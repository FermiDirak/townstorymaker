import { box } from 'townstorymaker';
import { Group } from 'three';
import { flowerPot, hedge, leafyTree, picketFence } from './greenery';
import { puddle } from './puddle';
import { streetLantern } from './streetLantern';
import { townhouse } from './townhouse';

/** The street: a row of storybook houses, cobbles, trees and lanterns. People stand around [0, 0, 0]. */
export function town({ isNight = false, isWet = true } = {}): Group {
  const group = new Group();
  group.name = 'town';
  const water = isNight ? '#5d6a8c' : '#a9bfd6';
  group.add(
    box({ size: [44, 0.2, 34], surface: 'cobbles', color: '#8b8d9b', accent: '#4a4d5c', at: [0, -0.2, 3] }),
    box({ size: [44, 0.12, 2.2], surface: 'cobbles', color: '#b5aca6', accent: '#7c7478', at: [0, 0, -4.7] }),
    box({ size: [44, 0.15, 0.16], color: '#c9c1ba', at: [0, 0, -3.55] }),
    townhouse({ wall: '#8fb5ad', roof: '#7a4c52', door: '#a8583f', at: [-6.1, 0.1, -5.9], width: 2.8 }),
    townhouse({ wall: '#eec98f', roof: '#51688a', door: '#3f7382', hasTimber: true, at: [-3.05, 0.1, -5.7], height: 3.1 }),
    townhouse({ wall: '#b59ac9', roof: '#5c4a78', door: '#e0a84f', flowers: '#fff1c9', at: [0, 0.1, -5.9], width: 2.9, height: 3.5 }),
    townhouse({ wall: '#e5a08a', roof: '#4e6a66', door: '#51688a', at: [3.05, 0.1, -5.7], height: 3.05 }),
    townhouse({ wall: '#9fbf98', roof: '#51688a', door: '#7a4c52', hasTimber: true, at: [6.1, 0.1, -5.9], width: 2.8, height: 3.4 }),
    ...[-7.4, -3.2, 1.6, 5.6].map((x, index) => townhouse({
      wall: ['#a7b2c4', '#b3adc0', '#a7b2c4', '#b3b6bd'][index], roof: '#66738c', door: '#66738c', at: [x, 0.5, -11.5], width: 3.6, height: 4.8 + (index % 2),
    })),
    townhouse({ wall: '#e9b3b0', roof: '#5c4a78', door: '#3f7382', at: [-9.1, 0.1, -5.8], height: 3.4 }),
    townhouse({ wall: '#a9c3d6', roof: '#7a4c52', door: '#e0a84f', at: [9.1, 0.1, -5.8], height: 3.2 }),
    leafyTree({ at: [-1.62, 0.1, -4.75] }),
    leafyTree({ at: [4.75, 0.1, -4.7], turn: 120 }),
    leafyTree({ at: [-4.8, 0.1, -4.6], turn: 70 }),
    hedge({ at: [2.95, 0.1, -5.2] }),
    hedge({ at: [-3.5, 0.1, -5.2] }),
    picketFence({ at: [2.75, 0.1, -4.75] }),
    picketFence({ at: [-3.6, 0.1, -4.75] }),
    flowerPot({ at: [1.32, 0.1, -5.35] }),
    flowerPot({ at: [0.16, 0.1, -5.3], color: '#f0f0ff' }),
    streetLantern({ at: [1.72, 0.1, -3.85], isBright: isNight }),
    streetLantern({ at: [-2.75, 0.1, -3.85], isBright: isNight }),
  );
  if (isWet) {
    group.add(
      puddle({ at: [-0.85, 0, 1.15], radius: 0.62, color: water }),
      puddle({ at: [1.15, 0, 0.35], radius: 0.5, color: water }),
      puddle({ at: [0.45, 0, 2.3], radius: 0.75, color: water }),
      puddle({ at: [-1.35, 0, -1.5], radius: 0.9, color: water }),
      puddle({ at: [0.9, 0, -2.1], radius: 0.7, color: water }),
    );
  }
  return group;
}
