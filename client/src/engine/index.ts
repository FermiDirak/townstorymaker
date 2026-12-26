import Character, { type CharacterLook } from './Character';
import type { ShotDefinition } from './ShotScene';

export * from './props';
export * from './sets';
export { stretchToSize, surface } from './surfaces';
export { Character };
export type { ShotDefinition, ShotTools } from './ShotScene';

export function character(look?: CharacterLook): Character {
  return new Character(look);
}

export function defineShot(definition: ShotDefinition): ShotDefinition {
  return definition;
}
