import * as THREE from 'three';
import SceneFinish, { finishOf } from './SceneFinish';
import type ShotScene from './ShotScene';
import drawCaption, { captionAt } from './drawCaption';

export default class FrameRenderer {
  readonly canvas = document.createElement('canvas');

  private readonly context: CanvasRenderingContext2D;

  private readonly renderer: THREE.WebGLRenderer;

  private finish: SceneFinish | null = null;

  constructor(width: number, height: number) {
    this.context = this.canvas.getContext('2d', { alpha: false })!;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.resize(width, height);
  }

  static async loadFont(): Promise<void> {
    const fonts = await document.fonts.load('900 40px Nunito');
    if (fonts.length === 0) throw new Error('The caption font is missing.');
  }

  resize(width: number, height: number): void {
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.renderer.setSize(width, height, false);
  }

  draw(shotScene: ShotScene, time: number): void {
    const { width, height } = this.canvas;
    shotScene.evaluate(time);
    this.drawScene(shotScene.scene, shotScene.camera.lens);
    const caption = captionAt(shotScene.shot, shotScene.shot.start + time);
    if (caption) drawCaption(this.context, caption, width, height);
  }

  drawScene(scene: THREE.Scene, lens: THREE.Camera): void {
    const finish = finishOf(scene);
    if (finish) {
      this.finish ??= new SceneFinish(this.renderer, scene, lens);
      this.finish.render(scene, lens, finish);
    } else {
      this.renderer.setRenderTarget(null);
      this.renderer.render(scene, lens);
    }
    this.context.drawImage(this.renderer.domElement, 0, 0, this.canvas.width, this.canvas.height);
  }

  dispose(): void {
    this.finish?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  clear(): void {
    this.context.fillStyle = '#000000';
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
