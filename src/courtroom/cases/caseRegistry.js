/**
 * Module: src/courtroom/cases/caseRegistry.js
 *
 * Registers case definitions, local assets and isolated save keys.
 * The shared player receives registrations from here and never imports released case data directly.
 */
import { firstObjectionCase } from '../data/firstObjection';
import { lastEncoreCase } from '../data/lastEncore';

const firstObjectionAssets = Object.freeze({
  'scene-court-archive': require('../../../assets/courtroom/archive-scene.jpg'),
  'portrait-rowan-vale': require('../../../assets/courtroom/rowan-vale.jpg'),
  'portrait-nia-ellis': require('../../../assets/courtroom/nia-ellis.jpg'),
});

const lastEncoreAssets = Object.freeze({
  'encore-scene-stage': require('../../../assets/courtroom/last-encore/main-stage.jpg'),
  'encore-scene-booth': require('../../../assets/courtroom/last-encore/control-booth.jpg'),
  'encore-layer-prompt-book': require('../../../assets/courtroom/last-encore/prompt-book.jpg'),
  'encore-layer-cue-strip': require('../../../assets/courtroom/last-encore/recovered-cue-strip.jpg'),
  'encore-layer-rehearsal-photo': require('../../../assets/courtroom/last-encore/rehearsal-mark.jpg'),
  'encore-layer-current-stage': require('../../../assets/courtroom/last-encore/current-stage-mark.jpg'),
  'encore-layer-manifest': require('../../../assets/courtroom/last-encore/signed-weight-manifest.jpg'),
  'encore-layer-weight-rail': require('../../../assets/courtroom/last-encore/current-weight-rail.jpg'),
  'encore-portrait-ruth': require('../../../assets/courtroom/last-encore/ruth-calder.jpg'),
  'encore-portrait-mara': require('../../../assets/courtroom/last-encore/mara-venn.jpg'),
  'encore-portrait-leo': require('../../../assets/courtroom/last-encore/leo-ash.jpg'),
  'encore-portrait-adrian': require('../../../assets/courtroom/last-encore/adrian-cross.jpg'),
});

export const DEFAULT_CASE_ID = firstObjectionCase.id;

const caseRegistrations = Object.freeze([
  Object.freeze({
    id: firstObjectionCase.id,
    definition: firstObjectionCase,
    assets: firstObjectionAssets,
    storageKey: '@casebound/courtroom/first-objection/v8',
    playable: true,
  }),
  Object.freeze({
    id: lastEncoreCase.id,
    definition: lastEncoreCase,
    assets: lastEncoreAssets,
    storageKey: '@casebound/courtroom/last-encore/v8',
    playable: true,
  }),
]);

const registrationById = new Map(
  caseRegistrations.map((registration) => [registration.id, registration]),
);

export function getCaseRegistration(caseId = DEFAULT_CASE_ID) {
  return registrationById.get(caseId) ?? null;
}

export function getPlayableCaseRegistrations() {
  return caseRegistrations.filter((registration) => registration.playable);
}
