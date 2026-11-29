// Procedural build kit. world.json refers to these as "kit:<id>".
// Every builder returns { object: THREE.Object3D, update?(t, night, dt) }.
// Builders work in plot-local space: origin = plot centre on the ground,
// +z faces the path (the "front"), footprint should stay within ~1.6 units of the origin.
// Add a new landmark per Reel by writing a builder file and registering it here.
import { monument } from './monument.js';
import { fishingDock } from './fishing-dock.js';
import { rocketCatch } from './rocket-catch.js';
import { kebabDisco } from './kebab-disco.js';

export const KITS = {
  'fishing-dock': fishingDock,
  'rocket-catch': rocketCatch,
  'kebab-disco': kebabDisco,
  monument, // generic fallback, also used if a .glb fails to load
  placeholder: monument,
};

export const KIT_DESCRIPTIONS = {
  'fishing-dock': 'Pond, plank dock, stickman dad fishing, jumping fish, LEVEL 1 DAD sign. options: { sign }',
  'rocket-catch': 'Catch tower with chopstick arms, launch mount, booster that launches and gets caught, tank farm, control room with logo, engineer NPC. options: { sign }',
  'kebab-disco': 'Disco kitchen: neon KEBAB TIME sign, grill with turning kebabs and smoke, orange chef mascot, dancing guy, light-up floor, disco ball. Tap: pop-up text + flare. options: { sign, popup }',
  monument: 'Stone plinth with a pink brain statue (fallback). options: { sign, color }',
  placeholder: 'Alias of monument',
};
