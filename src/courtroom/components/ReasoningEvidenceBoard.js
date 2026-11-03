/**
 * Module: src/courtroom/components/ReasoningEvidenceBoard.js
 *
 * Selects the registered reasoning-board presentation without owning case logic.
 * Released renderer IDs share the mobile-safe magnetic thread interaction.
 */
import { ReasoningThreadBoard } from './ReasoningThreadBoard';

const reasoningBoardRendererById = Object.freeze({
  connectItems: ReasoningThreadBoard,
  spatialConnections: ReasoningThreadBoard,
});

export function ReasoningEvidenceBoard({ presentation, ...props }) {
  const Renderer = reasoningBoardRendererById[presentation.rendererId];
  if (!Renderer) {
    throw new Error(
      `Unknown reasoning board renderer: ${presentation.rendererId}`,
    );
  }

  return <Renderer presentation={presentation} {...props} />;
}
