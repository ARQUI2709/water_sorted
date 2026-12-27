// ============================================
// MODE SELECT — pick a game mode
// ============================================

import React from 'react';
import { FONTS, UI, candy3d } from '../constants.js';
import { MODES, dayKey } from '../modes.js';
import { getSavedLevel, getDailyResult, getDailyStreak } from '../storage.js';
import { FullScreenPanel } from '../components/chrome.jsx';
import { Icon, StarRow } from '../components/icons.jsx';

function DailyStatus() {
  const today = dayKey();
  const result = getDailyResult(today);
  const streak = getDailyStreak(today);
  return (
    <span className="flex items-center gap-1.5">
      {result ? <><Icon name="check" size={12} color="#3fd68f" /> <StarRow count={result.stars} on={UI.accent.gold} /></> : 'New today'}
      {streak > 0 && <><Icon name="flame" size={12} color="#ff9040" />{streak}</>}
    </span>
  );
}

export function ModeSelect({ show, onClose, mode, onSelectMode, onGoHome }) {
  if (!show) return null;

  return (
    <FullScreenPanel show={show} onClose={onClose} title="GAME MODES">
      <div className="flex-1 overflow-y-auto px-4 pb-6 pt-1 w-full max-w-xl mx-auto">
        {Object.values(MODES).map(m => {
          const active = m.id === mode;
          return (
            <button
              key={m.id}
              onClick={() => onSelectMode(m.id)}
              aria-pressed={active}
              aria-label={m.name}
              className="w-full flex items-center gap-3 p-3 mb-2.5 text-left active:scale-95"
              style={{
                background: active ? UI.surface.active : UI.surface.base,
                border: active ? `2px solid ${m.color}` : UI.border.subtle,
                borderRadius: UI.radius.md,
                cursor: 'pointer',
                transition: 'transform 0.1s',
              }}
            >
              <span className="flex items-center justify-center shrink-0" style={{
                width: 50, height: 50, borderRadius: UI.radius.md,
                color: m.color, background: UI.candy.inner, border: `2px solid ${m.color}`,
              }}>
                <Icon name={m.icon} size={28} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center justify-between gap-2">
                  <span style={{ fontFamily: FONTS.orbitron, fontSize: UI.font.lg, color: '#fff' }}>{m.name}</span>
                  <span className="shrink-0" style={{ fontFamily: FONTS.default, fontSize: UI.font.sm, fontWeight: 700, color: m.color }}>
                    {m.id === 'daily' ? <DailyStatus /> : `Level ${getSavedLevel(m.id)}`}
                  </span>
                </span>
                <span className="block" style={{
                  fontFamily: FONTS.default, fontSize: UI.font.sm, lineHeight: 1.3,
                  color: UI.text.secondary, marginTop: 2,
                }}>
                  {m.desc}
                </span>
              </span>
            </button>
          );
        })}

        {onGoHome && (
          <button
            onClick={onGoHome}
            className="candy-btn w-full py-2.5 mt-2 flex items-center justify-center gap-2 active:scale-95"
            style={{
              background: UI.candy.button.blue.grad,
              color: '#fff', fontFamily: FONTS.default, fontWeight: 700, fontSize: UI.font.md,
              border: '2px solid rgba(255,255,255,0.45)', borderRadius: UI.radius.pill,
              boxShadow: candy3d(UI.candy.button.blue.edge, 3), cursor: 'pointer',
            }}
          >
            <Icon name="home" /> Home
          </button>
        )}
      </div>
    </FullScreenPanel>
  );
}
