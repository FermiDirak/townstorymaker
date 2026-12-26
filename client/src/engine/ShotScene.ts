import * as THREE from 'three';
import type { MoodName, SoundName } from '../../../shared/catalog';
import { sounds } from '../../../shared/catalog';
import { findCue, type TimelineShot } from '../../../shared/Timeline';
import Character from './Character';
import ShotCamera from './ShotCamera';
import { picturesReady } from './classic/pictures';
import { CAPTION_BAND } from './drawCaption';
import applyMood from './moods';
import named from './named';
import seededRandom from './seededRandom';

export interface SoundCue {
  sound: string;
  at: number;
  volume: number;
}

export interface ShotTools {
  scene: THREE.Scene;
  camera: ShotCamera;
  duration: number;
  random: () => number;
  cue(word: string, edge?: 'start' | 'end'): number;
  mood(name: MoodName): void;
  sound(name: SoundName | (string & {}), options?: { at?: number; volume?: number }): void;
  onFrame(update: (time: number) => void): void;
  loadModel(path: string): Promise<THREE.Group>;
}

export type ShotDefinition = (tools: ShotTools) => void | Promise<void>;

interface CarriedObject {
  object: THREE.Object3D;
  parent: THREE.Object3D;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  middle: THREE.Vector3;
}

const MIN_FACING = 0.3;

export default class ShotScene {
  readonly scene = new THREE.Scene();

  readonly camera = new ShotCamera();

  readonly soundCues: SoundCue[] = [];

  private readonly updates: ((time: number) => void)[] = [];

  private characters: Character[] = [];

  private carried: CarriedObject[] = [];

  private sun: THREE.DirectionalLight | null = null;

  private constructor(readonly shot: TimelineShot) {}

  static async build(
    definition: ShotDefinition,
    shot: TimelineShot,
    loadModel: ShotTools['loadModel'],
  ): Promise<ShotScene> {
    const shotScene = new ShotScene(shot);
    await definition(shotScene.tools(loadModel));
    await picturesReady();
    shotScene.finish();
    return shotScene;
  }

  get duration(): number {
    return this.shot.end - this.shot.start;
  }

  evaluate(time: number): void {
    this.carried.forEach(({ object, position, quaternion }) => {
      object.position.copy(position);
      object.quaternion.copy(quaternion);
    });
    this.characters.forEach((character) => character.evaluate(time));
    this.applyCarries(time);
    this.updates.forEach((update) => update(time));
    this.scene.updateMatrixWorld(true);
    this.camera.evaluate(time, this.duration);
  }

  faceProblems(time: number): string[] {
    this.evaluate(time);
    const { lens, subjects } = this.camera;
    const facing = new THREE.Vector3();
    const people = subjects.filter((subject) => subject instanceof Character);
    return people.flatMap((person) => {
      const face = person.head.localToWorld(new THREE.Vector3(0, 0.26, 0.27));
      const onScreen = face.clone().project(lens);
      if (Math.abs(onScreen.x) > 0.95 || Math.abs(onScreen.y) > 0.97) {
        return [`${person.name}'s face is out of the frame`];
      }
      const fromTop = (1 - onScreen.y) / 2;
      if (fromTop > CAPTION_BAND.top && fromTop < CAPTION_BAND.bottom) {
        return [`${person.name}'s face is behind the caption`];
      }
      const eye = lens.position;
      const direction = face.clone().sub(eye);
      facing.set(0, 0, 1).transformDirection(person.head.matrixWorld);
      if (facing.dot(direction) > -MIN_FACING * direction.length()) {
        return [`${person.name}'s face is turned away from the camera`];
      }
      const ray = new THREE.Raycaster(eye, direction.clone().normalize(), 0.1, direction.length() - 0.05);
      const blocker = ray.intersectObject(this.scene, true).find(({ object }) => {
        let owner: THREE.Object3D | null = object;
        while (owner && owner !== person) owner = owner.parent;
        return owner === null;
      });
      if (!blocker) return [];
      let owner = blocker.object;
      while (owner.name === '' && owner.parent) owner = owner.parent;
      return [`${person.name}'s face is hidden by ${owner.name || 'something'}`];
    });
  }

  dispose(): void {
    this.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      [object.material].flat().forEach((material: THREE.MeshStandardMaterial) => {
        material.map?.dispose();
        material.dispose();
      });
    });
    this.sun?.shadow.dispose();
  }

  private tools(loadModel: ShotTools['loadModel']): ShotTools {
    return {
      scene: this.scene,
      camera: this.camera,
      duration: this.duration,
      random: seededRandom(this.shot.shotId),
      cue: (word, edge = 'start') => findCue(this.shot, word)[edge] - this.shot.start,
      mood: (name) => {
        if (this.sun) throw new Error('mood() can only be used once per shot.');
        this.sun = applyMood(this.scene, name);
      },
      sound: (name, { at = 0, volume = 1 } = {}) => {
        if (!/\.\w+$/.test(name)) named('sound', sounds, name);
        this.soundCues.push({ sound: name, at, volume });
      },
      onFrame: (update) => { this.updates.push(update); },
      loadModel,
    };
  }

  private finish(): void {
    this.scene.traverse((object) => {
      if (object instanceof Character) this.characters.push(object);
    });
    const objects = new Set(this.characters.flatMap(({ carries }) => carries.map(({ object }) => object)));
    objects.forEach((object) => {
      if (!object.parent) this.scene.add(object);
      this.carried.push({
        object,
        parent: object.parent!,
        position: object.position.clone(),
        quaternion: object.quaternion.clone(),
        middle: ShotScene.middleOf(object),
      });
    });
    if (!this.sun) this.sun = applyMood(this.scene, 'day');
    this.scene.updateMatrixWorld(true);
    this.characters.forEach((character) => character.evaluate(0));
    this.characters.forEach((character) => character.evaluate(0));
    this.applyCarries(0);
    this.camera.start(this.scene);
    const focus = this.camera.focus.clone().setY(0);
    this.sun.target.position.copy(focus);
    this.sun.position.add(focus);
    this.evaluate(0);
  }

  private static middleOf(object: THREE.Object3D): THREE.Vector3 {
    object.updateWorldMatrix(true, true);
    const toLocal = object.matrixWorld.clone().invert();
    const bounds = new THREE.Box3();
    object.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.geometry.computeBoundingBox();
      const partToObject = toLocal.clone().multiply(part.matrixWorld);
      bounds.union(part.geometry.boundingBox.clone().applyMatrix4(partToObject));
    });
    return bounds.isEmpty() ? new THREE.Vector3() : bounds.getCenter(new THREE.Vector3());
  }

  private applyCarries(time: number): void {
    this.characters.forEach((character) => {
      character.carries.forEach(({
        object, hand, at, until, tilt,
      }) => {
        if (time < at || time >= until) return;
        const { parent, quaternion, middle } = this.carried.find((carried) => carried.object === object)!;
        const held = tilt === null
          ? quaternion
          : new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, THREE.MathUtils.degToRad(tilt)));
        const turn = character.getWorldQuaternion(new THREE.Quaternion()).multiply(held);
        const position = character.carryPoint(hand);
        if (hand === 'both') position.sub(middle.clone().multiply(object.scale).applyQuaternion(turn));
        const world = new THREE.Matrix4().compose(position, turn, object.scale);
        const local = parent.matrixWorld.clone().invert().multiply(world);
        local.decompose(object.position, object.quaternion, new THREE.Vector3());
      });
    });
  }
}
