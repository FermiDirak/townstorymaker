import * as THREE from 'three';
import Character from '@engine/Character';
import FrameRenderer from '@engine/FrameRenderer';
import ShotScene from '@engine/ShotScene';
import { resident, residents, type ResidentName } from './cast';
import { car, longStreet } from './scenery';

const FIELD_OF_VIEW = 32;
const EYE_HEIGHT = 2.2;
const GROUND_MARGIN = 0.85;
const MAX_PIXEL_RATIO = 1.75;
const EXPOSURE = 1.14;
/** Below this, the sign covers the sides of the street, so people stand under it. */
const NARROW_WIDTH = 760;
const REACTION_SECONDS = 2.6;

export interface Speech {
  text: string;
  x: number;
  y: number;
}

/** A street that fills the bottom of its box, with sky above it. People watch the pointer. */
export default class LiveTown {
  private readonly renderer: THREE.WebGLRenderer;

  private readonly lens = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 160);

  private readonly target = new THREE.Vector3(0, 9, 5);

  private readonly raycaster = new THREE.Raycaster();

  private width = 1;

  private height = 1;

  /** Pixels per unit, at the people. */
  private unit = 100;

  private distance = 20;

  private time = 0;

  private speaking: { person: Character; until: number } | null = null;

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly shot: ShotScene,
    private readonly mark: THREE.Object3D,
    private readonly people: Character[],
    private readonly onSpeech: (speech: Speech | null) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = EXPOSURE;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  }

  static async open(canvas: HTMLCanvasElement, mood: 'day' | 'night', onSpeech: (speech: Speech | null) => void): Promise<LiveTown> {
    await FrameRenderer.loadFont();
    const mark = new THREE.Object3D();
    const spots: [ResidentName, [number, number, number], number][] = mood === 'day'
      ? [['narrator', [0, 0, 0.9], 0], ['grandma', [-1.45, 0, 0.3], 8], ['mayor', [1.5, 0, 0.2], -8], ['child', [2.75, 0, 0.9], -12],
        ['baker', [-3, 0, 0.6], 12], ['teacher', [4.3, 0, 0.1], -14]]
      : canvas.clientWidth < NARROW_WIDTH
        ? [['grandma', [-1, 0, 0.6], 0], ['mayor', [0, 0, 0.3], 0], ['child', [0.95, 0, 0.9], 0]]
        : [['baker', [-5.6, 0, 0.3], 22], ['grandma', [-4.4, 0, 0.8], 18], ['child', [4.3, 0, 0.9], -16], ['mayor', [5.4, 0, 0.2], -22]];
    const people = spots.map(([name, at, turn]) => resident(name, at, turn));
    const shot = await ShotScene.build(({ scene, onFrame, mood: setMood }) => {
      setMood(mood);
      const ride = car(mood === 'night');
      scene.add(longStreet(mood === 'night'), ride, mark, ...people);
      onFrame((time) => { ride.position.set(((time * 4.2 + 14) % 60) - 30, Math.abs(Math.sin(time * 9)) * 0.02, -2.3); });
      people.forEach((person) => person.lookTo(mark));
    }, { shotId: mood, start: 0, end: 1e6, firstWord: null, words: [] }, () => Promise.reject(new Error('No models here.')));
    shot.scene.background = null;
    shot.scene.traverse((object) => {
      if (!(object instanceof THREE.DirectionalLight)) return;
      Object.assign(object.shadow.camera, { left: -13, right: 13 });
      object.shadow.camera.updateProjectionMatrix();
    });
    return new LiveTown(canvas, shot, mark, people, onSpeech);
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.unit = Math.min(102, Math.max(66, width / 13.6));
    this.distance = height / this.unit / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
    this.renderer.setSize(width, height, false);
    this.lens.aspect = width / height;
    // Slides the picture down so the street sits at the bottom without tilting the camera.
    this.lens.setViewOffset(width, height, 0, (EYE_HEIGHT + GROUND_MARGIN) * this.unit - height / 2, width, height);
    const fog = this.shot.scene.fog as THREE.Fog;
    fog.near = this.distance + 12;
    fog.far = this.distance + 60;
    this.draw(0);
  }

  pointAt(x: number, y: number): void {
    const eyeLine = this.height - (EYE_HEIGHT + GROUND_MARGIN) * this.unit;
    this.target.set((x - this.width / 2) / this.unit, EYE_HEIGHT + (eyeLine - y) / this.unit, 4);
  }

  personAt(x: number, y: number): Character | null {
    this.raycaster.setFromCamera(new THREE.Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2), this.lens);
    const [hit] = this.raycaster.intersectObjects(this.people, true);
    let owner: THREE.Object3D | null = hit?.object ?? null;
    while (owner && !(owner instanceof Character)) owner = owner.parent;
    return owner;
  }

  poke(person: Character): void {
    const { pose, face } = residents[person.name as ResidentName];
    const at = this.time;
    person.jump({ at, height: 0.35 }).pose(pose, { at }).face(face, { at }).talk({ start: at + 0.2, end: at + 1.6 });
    person.pose('stand', { at: at + REACTION_SECONDS }).face('neutral', { at: at + REACTION_SECONDS });
    this.speaking = { person, until: at + REACTION_SECONDS };
  }

  draw(seconds: number): void {
    this.time += seconds;
    this.mark.position.lerp(this.target, seconds === 0 ? 1 : 1 - Math.exp(-seconds * 7));
    this.shot.evaluate(this.time);
    this.lens.position.set(this.mark.position.x * 0.05, EYE_HEIGHT, this.distance);
    this.lens.rotation.set(0, 0, 0);
    this.lens.updateMatrixWorld();
    this.renderer.render(this.shot.scene, this.lens);
    this.speak();
  }

  dispose(): void {
    this.shot.dispose();
    this.renderer.dispose();
  }

  private speak(): void {
    if (!this.speaking) return;
    const { person, until } = this.speaking;
    if (this.time > until) {
      this.speaking = null;
      this.onSpeech(null);
      return;
    }
    const top = person.head.localToWorld(new THREE.Vector3(0, residents[person.name as ResidentName].top, 0)).project(this.lens);
    this.onSpeech({
      text: residents[person.name as ResidentName].says,
      x: ((top.x + 1) / 2) * this.width,
      y: ((1 - top.y) / 2) * this.height,
    });
  }
}
