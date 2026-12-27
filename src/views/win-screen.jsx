// ============================================
// WIN SCREEN — victory overlay with stats
// ============================================

import React from 'react';
import { FONTS, UI, candy3d } from '../constants.js';
import { Icon } from '../components/icons.jsx';
import { Confetti } from '../components.jsx';
import { ModalCard } from '../components/chrome.jsx';

export function WinScreen({ show, stars, moves, mopt, time, streak, onNext, nextLabel = "NEXT LEVEL", onReplay, onOpenMap, onOpenModes }) {
  if (!show) return null;

  const stats = [
    { value: moves, label: "moves", color: null },
    mopt > 0 ? { value: mopt, label: "optimal", color: "#c4aaff" } : null,
    { value: time, label: "time", color: null },
    streak > 1 ? { value: <span className="inline-flex items-center gap-1"><Icon name="flame" size={16} />{streak}</span>, label: "streak", color: "#ff9040" } : null,
  ].filter(Boolean);

  return (
    <>
      <Confetti />
      <ModalCard
        show={show}
        title={null}
        ariaLabel="Level complete"
        backdropClose={false}
        showClose={false}
        zIndex={UI.z.win}
      >
        <div className="text-center">
          <div style={{ fontSize: "2.5rem", marginBottom: 6, animation: "float 2s ease-in-out infinite" }}>
            <Icon name="trophy" size={54} color={UI.accent.gold} />
          </div>

          <h2 className="font-black tracking-wide mb-2" style={{
            fontFamily: FONTS.orbitron,
            fontSize: UI.font.xl,
            color: "#ffc83d",
            textShadow: "0 3px 0 #8a4d00, 0 6px 16px rgba(0,0,0,0.4)",
          }}>
            COMPLETE!
          </h2>

          {stars > 0 && (
            <div className="flex justify-center gap-1 mb-3" style={{ fontSize: "2.2rem" }}>
              {[1, 2, 3].map(i => (
                <span key={i} style={{
                  color: i <= stars ? "#ffd84d" : "rgba(255,255,255,0.15)",
                  filter: i <= stars ? "drop-shadow(0 2px 0 #b06000) drop-shadow(0 0 7px rgba(255,200,60,0.6))" : "none",
                  animation: i <= stars ? `starPop 0.4s ease-out ${0.2 + i * 0.15}s both` : "none",
                  display: "inline-block",
                }}>
                  <Icon name="star" size={38} style={{ display: "block" }} />
                </span>
              ))}
            </div>
          )}

          {/* Stat tiles */}
          <div className="flex justify-center gap-2 mb-4" style={{ fontFamily: FONTS.default }}>
            {stats.map((stat, i) => (
              <div key={i} className="text-center px-3 py-2 flex-1" style={{
                background: UI.surface.raised,
                border: UI.border.subtle,
                borderRadius: UI.radius.md,
                minWidth: 0,
              }}>
                <div className="font-bold" style={{
                  fontSize: "1.1rem",
                  color: stat.color || "#fff",
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                  fontFamily: FONTS.orbitron,
                }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: UI.font.xs, color: UI.text.muted }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={onNext}
            className="candy-btn w-full py-3 font-bold text-white flex items-center justify-center gap-2 active:scale-95"
            style={{
              fontFamily: FONTS.orbitron,
              fontSize: UI.font.md,
              background: UI.accent.primaryGrad,
              boxShadow: `${candy3d("#3346c4", 4)}, 0 0 16px rgba(90,123,255,0.4)`,
              letterSpacing: "0.1em",
              minHeight: 48,
              borderRadius: UI.radius.pill,
              border: "2px solid rgba(255,255,255,0.65)",
              cursor: "pointer",
            }}
          >
            {nextLabel} <Icon name="arrow" size={18} strokeWidth={2.8} />
          </button>

          {/* Secondary actions */}
          <div className="flex gap-2 mt-3">
            {onReplay && (
              <button
                onClick={onReplay}
                className="flex-1 py-2 font-semibold flex items-center justify-center gap-1.5 active:scale-95"
                style={{
                  fontFamily: FONTS.default,
                  fontSize: UI.font.sm,
                  color: UI.text.secondary,
                  background: UI.surface.base,
                  border: UI.border.subtle,
                  borderRadius: UI.radius.pill,
                  cursor: "pointer",
                }}
              >
                <Icon name="retry" size={15} /> Replay
              </button>
            )}
            {(onOpenMap || onOpenModes) && (
              <button
                onClick={onOpenMap || onOpenModes}
                className="flex-1 py-2 font-semibold flex items-center justify-center gap-1.5 active:scale-95"
                style={{
                  fontFamily: FONTS.default,
                  fontSize: UI.font.sm,
                  color: UI.text.secondary,
                  background: UI.surface.base,
                  border: UI.border.subtle,
                  borderRadius: UI.radius.pill,
                  cursor: "pointer",
                }}
              >
                <Icon name={onOpenMap ? "map" : "modes"} size={15} /> {onOpenMap ? "Map" : "Modes"}
              </button>
            )}
          </div>
        </div>
      </ModalCard>
    </>
  );
}
