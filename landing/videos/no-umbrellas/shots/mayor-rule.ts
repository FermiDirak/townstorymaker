import { defineShot, paper } from 'townstorymaker';
import { Group } from 'three';
import { mayor } from '../assets/mayor';
import { addRainyStreet } from '../assets/rainyStreet';

export default defineShot(({ scene, camera, cue, mood, onFrame, random, sound }) => {
  addRainyStreet({ scene, random, onFrame, mood });
  const boss = mayor();
  const rule = new Group();
  rule.name = 'rule';
  rule.add(paper({ text: 'NO UMBRELLAS', at: [0, -0.3, 0.02] }));
  scene.add(boss, rule);
  boss.face('neutral').pose('hold').carry(rule, { hand: 'both' }).face('angry', { at: cue('rule') });
  sound('thud', { at: cue('rule'), volume: 0.5 });
  camera.frame(boss, { size: 'medium', height: -12 }).pushIn(0.12);
});
