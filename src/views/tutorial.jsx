// ============================================
// TUTORIAL — first-time "how to play" overlay
// ============================================

import React from 'react';
import { FONTS, UI, MAIN_COLORS, candy3d } from '../constants.js';
import { BottleArt } from '../components.jsx';
import { Icon, StarRow } from '../components/icons.jsx';
import { ModalCard } from '../components/chrome.jsx';

function TutorialBottle({ slices, highlight }) {
  return (
    <BottleArt w={48} colors={slices} style={{
      filter: highlight ? "drop-shadow(0 0 12px rgba(255,255,255,0.45))" : "none",
    }} />
  );
}

const RED = MAIN_COLORS[0];
const BLUE = MAIN_COLORS[2];

const STEPS = [
  {
    title: "TOCA PARA VERTER",
    body: "Toca una botella para seleccionarla, luego toca otra para verter. Solo puedes verter sobre el mismo color o en una botella vacía.",
    art: (
      <div className="flex items-center justify-center gap-4">
        <TutorialBottle slices={[BLUE, RED, RED]} highlight />
        <Icon name="arrow" size={26} color={UI.text.secondary} />
        <TutorialBottle slices={[RED]} />
      </div>
    ),
  },
  {
    title: "ORDENAR PARA GANAR",
    body: "Llena cada botella con un solo color para completarla. Ordena cada color para ganar el nivel.",
    art: (
      <div className="flex items-center justify-center gap-4">
        <TutorialBottle slices={[RED, RED, RED, RED]} highlight />
        <Icon name="check" size={32} color="#3fd68f" />
        <TutorialBottle slices={[BLUE, BLUE, BLUE, BLUE]} highlight />
      </div>
    ),
  },
  {
    title: "ESTRELLAS Y AYUDAS",
    body: "Menos movimientos dan más estrellas (hasta 3 estrellas). Deshacer y pistas son limitados. En niveles avanzados, algunos colores están ocultos tras ? hasta que los descubres.",
    art: (
      <div className="flex flex-col items-center gap-4">
        <StarRow count={3} size={34} gap={4} on={UI.accent.gold} />
        <span className="flex gap-6" style={{ color: UI.text.secondary }}>
          <Icon name="undo" size={28} /><Icon name="hint" size={28} />
        </span>
      </div>
    ),
  },
];

export function Tutorial({ show, onClose }) {
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    if (show) setStep(0);
  }, [show]);

  if (!show) return null;

  const last = step === STEPS.length - 1;
  const s = STEPS[step];

  return (
    <ModalCard show={show} onClose={onClose} title="CÓMO JUGAR" showClose={false} backdropClose={false}>
      <div className="text-center">
        <div className="flex items-center justify-center mb-4" style={{ minHeight: 140 }}>
          {s.art}
        </div>

        <div className="font-bold mb-2" style={{
          fontFamily: FONTS.orbitron,
          fontSize: UI.font.md,
          color: UI.accent.gold,
          textShadow: "0 2px 0 rgba(140,80,0,0.4)",
        }}>
          {s.title}
        </div>

        <p style={{
          fontFamily: FONTS.default,
          fontSize: UI.font.md,
          color: UI.text.secondary,
          lineHeight: 1.45,
          minHeight: 72,
        }}>
          {s.body}
        </p>

        {/* Step dots */}
        <div className="flex justify-center gap-1.5 my-4">
          {STEPS.map((_, i) => (
            <span key={i} className="rounded-full" style={{
              width: 8, height: 8,
              background: i === step
                ? "linear-gradient(135deg,#34d2f7,#9b5cf6)"
                : "rgba(255,255,255,0.15)",
              boxShadow: i === step ? "0 0 6px rgba(100,180,255,0.6)" : "none",
              transition: "background 0.2s",
            }} />
          ))}
        </div>

        <button
          onClick={() => last ? onClose() : setStep(n => n + 1)}
          className="candy-btn w-full py-3 font-bold text-white flex items-center justify-center gap-2 active:scale-95"
          style={{
            fontFamily: FONTS.orbitron,
            fontSize: UI.font.md,
            background: UI.accent.primaryGrad,
            boxShadow: candy3d("#3346c4", 4),
            letterSpacing: "0.1em",
            minHeight: 48,
            borderRadius: UI.radius.pill,
            border: "2px solid rgba(255,255,255,0.60)",
            cursor: "pointer",
          }}
        >
          {last ? "¡ENTENDIDO!" : <>SIGUIENTE <Icon name="arrow" size={18} strokeWidth={2.8} /></>}
        </button>

        {!last && (
          <button
            onClick={onClose}
            className="w-full py-2 mt-1 active:scale-95"
            style={{
              fontFamily: FONTS.default,
              fontSize: UI.font.sm,
              color: UI.text.muted,
              background: "none",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Saltar
          </button>
        )}
      </div>
    </ModalCard>
  );
}
