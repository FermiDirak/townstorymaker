import { paper } from 'townstorymaker';
import { Group } from 'three';

/** A sheet held in front of the hand, which never covers the writing. */
export function heldPage(text: string): Group {
  const group = new Group();
  group.name = 'page';
  group.add(paper({ text, at: [0, 0.02, 0.2] }));
  return group;
}
