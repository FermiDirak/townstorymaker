# Making something new

For when the story needs something that `catalogue.md` doesn't have. Try to tell it with what exists first.

## The rule that can't be broken

The app draws frames in any order, so every frame must depend only on its time.

- In `onFrame((time) => ...)`, work everything out from `time`. Never add to a value from the frame before.
- Use the shot's `random()`, not `Math.random()`, and call it while building the shot, not inside `onFrame`.
- Don't use `Date`, timers or `performance.now()`.

## Objects

Build them from a few big shapes. A viewer sees each shot for a second or two on a phone, so the outline matters more than the detail.

```ts
// assets/well.ts
import { box, cylinder } from 'townstorymaker';
import { Group } from 'three';

type Placement = { at?: [number, number, number] };

export function well({ at = [0, 0, 0] }: Placement = {}) {
  const group = new Group();
  group.name = 'well';
  group.add(
    cylinder({ radius: 0.7, height: 0.7, color: '#8c8a92' }),
    cylinder({ radius: 0.56, height: 0.02, color: '#15131a', at: [0, 0.7, 0] }),
    box({ size: [0.1, 1.9, 0.1], color: '#6a4a32', at: [-0.65, 0, 0] }),
    box({ size: [0.1, 1.9, 0.1], color: '#6a4a32', at: [0.65, 0, 0] }),
    box({ size: [1.8, 0.12, 1], color: '#9a4a40', at: [0, 1.9, 0] }),
  );
  group.position.set(...at);
  return group;
}
```

- Give every group a `name`. Then `tsmaker check` can tell you what's hiding a face.
- Make each function work without any options, so the user can see it in the Assets tab.
- Sizes: an adult is 1.8 tall, a door 2.2, a table 1, a seat 0.55.
- If someone holds it in one hand, put the handle at `[0, 0, 0]`.

## Places

A place is a function that returns everything that stays the same there. Keep it open toward the camera, and leave the middle empty for people. If one needs its own light or movement, pass in the shot's tools:

```ts
// assets/rain.ts
import { BoxGeometry, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three';
import type { ShotTools } from 'townstorymaker';

const COUNT = 300;
const TOP = 6;
const SPEED = 9;

export function addRain({ scene, random, onFrame }: Pick<ShotTools, 'scene' | 'random' | 'onFrame'>) {
  const drops = Array.from({ length: COUNT }, () => ({
    x: (random() - 0.5) * 9, y: random() * TOP, z: random() * 7 - 4,
  }));
  const material = new MeshBasicMaterial({ color: '#cfe3f5', transparent: true, opacity: 0.55 });
  const rain = new InstancedMesh(new BoxGeometry(0.012, 0.3, 0.012), material, COUNT);
  rain.name = 'rain';
  rain.frustumCulled = false;
  scene.add(rain);
  const matrix = new Matrix4();
  onFrame((time) => {
    drops.forEach(({ x, y, z }, index) => {
      const fallen = (((y - time * SPEED) % TOP) + TOP) % TOP;
      rain.setMatrixAt(index, matrix.makeTranslation(x, fallen, z));
    });
    rain.instanceMatrix.needsUpdate = true;
  });
}
```

Steam, snow, sparks and confetti work the same way: random starting points, then a position worked out from `time`.

## Movement

`progress` below goes from 0 to 1 and stays there. Use it to open a door, raise a flag or grow something:

```ts
onFrame((time) => {
  const progress = Math.min(1, Math.max(0, (time - cue('opened')) / 0.3));
  entrance.hinge.rotation.y = -1.9 * (1 - (1 - progress) ** 3);
});
```

Quick moves of 0.2 to 0.3 seconds that then hold suit this style better than slow ones.

## Models and pictures

- **Models:** use `await loadModel('assets/cake.glb')` for a `.glb` file.
- **Faces, clothes and hair:** `classic` characters can wear your own files. `writing-shots.md` explains the sizes.
- Only use files the user made or has the rights to.

## Check it

Look at it from the front in a shot with `tsmaker look <id>`. Then use `--strip` to see the start, middle and end if it moves.
