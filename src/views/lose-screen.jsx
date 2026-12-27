// ============================================
// LOSE SCREEN — out of time / out of moves
// ============================================

import React from 'react';
import { FONTS, UI, candy3d } from '../constants.js';
import { ModalCard } from '../components/chrome.jsx';
import { Icon } from '../components/icons.jsx';

export function LoseScreen({ reason, doneCount, numColors, onRetry, onOpenModes }) {
  if (!reason) return null;
  const byTime = reason === 'time';

  return (
    <ModalCard show title={null} ariaLabel="Level failed" backdropClose={false} showClose={false} zIndex={UI.z.win}>
      <div className="text-center">
        <Icon name={byTime ? 'clock' : 'moves'} size={52} color={UI.accent.danger} />
        <h2 className="mt-2 mb-1" style={{
          fontFamily: FONTS.orbitron, fontSize: UI.font.xl, color: UI.accent.danger,
          textShadow: '0 3px 0 rgba(0,0,0,0.4)',
        }}>
          {byTime ? "TIME'S UP!" : 'OUT OF MOVES!'}
        </h2>
        <p className="mb-4" style={{ fontFamily: FONTS.default, fontSize: UI.font.md, color: UI.text.secondary }}>
          You completed {doneCount} of {numColors} colors.
        </p>
        <button
          onClick={onRetry}
          className="candy-btn w-full py-3 flex items-center justify-center gap-2 text-white active:scale-95"
          style={{
            fontFamily: FONTS.orbitron, fontSize: UI.font.md, letterSpacing: '0.1em', minHeight: 48,
            background: UI.accent.primaryGrad, boxShadow: candy3d('#3346c4', 4),
            borderRadius: UI.radius.pill, border: '2px solid rgba(255,255,255,0.65)', cursor: 'pointer',
          }}
        >
          <Icon name="retry" /> TRY AGAIN
        </button>
        <button
          onClick={onOpenModes}
          className="w-full py-2 mt-3 flex items-center justify-center gap-1.5 active:scale-95"
          style={{
            fontFamily: FONTS.default, fontSize: UI.font.sm, fontWeight: 600, color: UI.text.secondary,
            background: UI.surface.base, border: UI.border.subtle, borderRadius: UI.radius.pill, cursor: 'pointer',
          }}
        >
          <Icon name="modes" size={16} /> Game modes
        </button>
      </div>
    </ModalCard>
  );
}
