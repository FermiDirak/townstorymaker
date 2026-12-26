import * as THREE from 'three';
import type { FaceName, PoseName } from '../../../../../shared/catalog';
import type { TimelineShot } from '../../../../../shared/Timeline';
import Character from '../../../engine/Character';
import type FrameRenderer from '../../../engine/FrameRenderer';
import ShotScene, { type ShotTools } from '../../../engine/ShotScene';

export type MakeAsset = (tools: ShotTools) => unknown;

export interface Acting {
  pose: PoseName;
  face: FaceName;
}

/** Where the camera is: turned and tilted around a point, which `offset` moves away from the asset's middle. */
export interface AssetView {
  turn: number;
  tilt: number;
  zoom: number;
  offset: THREE.Vector3;
}

const SHOT: TimelineShot = {
  shotId: 'asset', start: 0, end: 60, firstWord: 0, words: [],
};
const BACKDROP = '#3b4252';
const FIELD_OF_VIEW = 32;
const PLACE_WIDTH = 5;
const PLACE_DISTANCE = 9.5;
const PLACE_CENTER = new THREE.Vector3(0, 1.5, -0.5);
const MARGIN = 1.2;
const START_TILT = 8;
const LOWEST_LENS = 0.05;

function objectsIn(made: unknown): THREE.Object3D[] {
  if (made instanceof THREE.Object3D) return [made];
  if (typeof made !== 'object' || made === null) return [];
  return Object.values(made).filter((value) => value instanceof THREE.Object3D);
}

function shadowCatcher(height: number): THREE.Mesh {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.35 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = height - 0.002;
  floor.receiveShadow = true;
  return floor;
}

export default class AssetScene {
  readonly distance: number;

  private readonly startTurn: number;

  private readonly ground: number;

  private readonly fog: THREE.Fog | null;

  private readonly lens = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 120);

  private readonly center: THREE.Vector3;

  private constructor(
    private readonly shotScene: ShotScene,
    readonly isCharacter: boolean,
    bounds: THREE.Box3,
  ) {
    const size = bounds.getSize(new THREE.Vector3());
    const isPlace = AssetScene.isPlace(bounds);
    const viewHeight = Math.max(size.y, Math.hypot(size.x, size.z)) * MARGIN;
    this.ground = isPlace ? 0 : bounds.min.y;
    this.fog = shotScene.scene.fog instanceof THREE.Fog ? shotScene.scene.fog.clone() : null;
    this.startTurn = isPlace ? 0 : 20;
    this.center = isPlace ? PLACE_CENTER : bounds.getCenter(new THREE.Vector3());
    this.distance = isPlace
      ? PLACE_DISTANCE
      : viewHeight / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2)) + size.z / 2;
  }

  static async build(
    make: MakeAsset, loadModel: ShotTools['loadModel'], acting?: Acting,
  ): Promise<AssetScene | null> {
    const bounds = new THREE.Box3();
    let isCharacter = false;
    const shotScene = await ShotScene.build(async (tools) => {
      const { scene } = tools;
      const made = await make(tools);
      const objects = objectsIn(made);
      isCharacter = made instanceof Character;
      if (made instanceof Character && acting) made.pose(acting.pose).face(acting.face);
      objects.filter(({ parent }) => !parent).forEach((object) => scene.add(object));
      (objects.length > 0 ? objects : [scene]).forEach((object) => bounds.expandByObject(object));
      if (AssetScene.isVisible(bounds) && !AssetScene.isPlace(bounds)) {
        scene.background ??= new THREE.Color(BACKDROP);
        scene.add(shadowCatcher(bounds.min.y));
      }
    }, SHOT, loadModel);
    if (AssetScene.isVisible(bounds)) return new AssetScene(shotScene, isCharacter, bounds);
    shotScene.dispose();
    return null;
  }

  /** How far down the view can move before it's under the ground. */
  get lowestOffset(): number {
    return Math.min(0, this.ground - this.center.y);
  }

  startView(): AssetView {
    return {
      turn: this.startTurn, tilt: START_TILT, zoom: 1, offset: new THREE.Vector3(),
    };
  }

  draw(renderer: FrameRenderer, time: number, {
    turn, tilt, zoom, offset,
  } = this.startView()): void {
    const { width, height } = renderer.canvas;
    this.shotScene.evaluate(time);
    this.lens.aspect = width / height;
    this.lens.updateProjectionMatrix();
    const target = this.center.clone().add(offset);
    this.lens.position
      .setFromSphericalCoords(
        (this.distance * zoom) / Math.min(1, this.lens.aspect),
        THREE.MathUtils.degToRad(90 - tilt),
        THREE.MathUtils.degToRad(turn),
      )
      .add(target);
    this.lens.position.y = Math.max(this.lens.position.y, this.ground + LOWEST_LENS);
    this.lens.lookAt(target);
    this.moveFog(this.distance * Math.max(0, zoom - 1));
    renderer.drawScene(this.shotScene.scene, this.lens);
  }

  dispose(): void {
    this.shotScene.dispose();
  }

  /** Keeps places clear of their own fog when they're seen from farther away than in a shot. */
  private moveFog(extraDistance: number): void {
    const { fog } = this.shotScene.scene;
    if (!this.fog || !(fog instanceof THREE.Fog)) return;
    fog.near = this.fog.near + extraDistance;
    fog.far = this.fog.far + extraDistance;
  }

  private static isVisible({ min, max }: THREE.Box3): boolean {
    return [...min, ...max].every(Number.isFinite);
  }

  private static isPlace(bounds: THREE.Box3): boolean {
    const { x, z } = bounds.getSize(new THREE.Vector3());
    return Math.max(x, z) > PLACE_WIDTH;
  }
}
