/**
 * Module: src/courtroom/puzzles/alignLayers.js
 *
 * Contains pure geometry helpers for the reusable image-alignment puzzle.
 * All positions are clamped to case-authored bounds before solved-state comparison.
 */
function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

export function clampLayerPosition(presentation, position) {
  return {
    x: clamp(position.x, presentation.bounds.minX, presentation.bounds.maxX),
    y: clamp(position.y, presentation.bounds.minY, presentation.bounds.maxY),
  };
}

export function isLayerAlignmentSolved(presentation, position) {
  const horizontalDistance = position.x - presentation.targetOffset.x;
  const verticalDistance = position.y - presentation.targetOffset.y;
  return (
    Math.hypot(horizontalDistance, verticalDistance) <=
    presentation.snapTolerance
  );
}

export function normaliseLayerPosition(presentation, position) {
  const bounded = clampLayerPosition(presentation, position);
  if (!isLayerAlignmentSolved(presentation, bounded)) return bounded;
  return { ...presentation.targetOffset };
}

export function createInitialLayerPosition(presentation) {
  return normaliseLayerPosition(presentation, presentation.initialOffset);
}

export function moveLayerBy(presentation, position, delta) {
  return normaliseLayerPosition(presentation, {
    x: position.x + delta.x,
    y: position.y + delta.y,
  });
}

export function stepLayerPosition(presentation, position, direction) {
  const movementByDirection = {
    up: { x: 0, y: -presentation.stepSize },
    down: { x: 0, y: presentation.stepSize },
    left: { x: -presentation.stepSize, y: 0 },
    right: { x: presentation.stepSize, y: 0 },
  };
  return moveLayerBy(
    presentation,
    position,
    movementByDirection[direction] ?? { x: 0, y: 0 },
  );
}
