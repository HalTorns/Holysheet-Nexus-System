import { useEffect, useState } from "react";
import { OUTCOME_INFO, REVEAL_MS, type NexusOutcome } from "../domain/nexus-engine";

/** idle : éteint · waiting : fluctuation en attente du résultat · result : stabilisation puis révélation. */
export type DevicePhase = "idle" | "waiting" | "result";

const SIZE = 260;
const C = SIZE / 2;
const CELL_DISTANCE = 72;
const CELL_RADIUS = 28;
const STEP_MS = REVEAL_MS / 5; // une cellule verrouillée par pas, sens horaire

const hexagon = (cx: number, cy: number, r: number, rotation = 0) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((rotation + i * 60) * Math.PI) / 180;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(" ");

const cellCenter = (i: number): [number, number] => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return [C + CELL_DISTANCE * Math.cos(a), C + CELL_DISTANCE * Math.sin(a)];
};

/** Cellules allumées au final : les N premières dans le sens horaire depuis le haut. */
export const finalCells = (outcome: NexusOutcome) =>
  [0, 1, 2, 3, 4].map((i) => i < OUTCOME_INFO[outcome].cells);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function NexusDevice({
  phase,
  outcome,
  instant = false
}: {
  phase: DevicePhase;
  outcome?: NexusOutcome | undefined;
  /** Révélation immédiate, sans animation (préférence d'accessibilité ou choix utilisateur). */
  instant?: boolean;
}) {
  const [lit, setLit] = useState<boolean[]>([false, false, false, false, false]);
  const [locked, setLocked] = useState(0); // nombre de cellules verrouillées (sens horaire)
  const reduced = instant || prefersReducedMotion();

  useEffect(() => {
    const timers: number[] = [];
    if (phase === "idle") {
      setLit([false, false, false, false, false]);
      setLocked(0);
    } else if (phase === "waiting") {
      setLocked(0);
      if (!reduced) {
        // Clignotement irrégulier et indépendant de chaque cellule ; l'animation ne décide de rien.
        timers.push(
          window.setInterval(
            () => setLit((cells) => cells.map((on) => (Math.random() < 0.35 ? !on : on))),
            110
          )
        );
      }
    } else if (outcome) {
      const target = finalCells(outcome);
      if (reduced) {
        setLit(target);
        setLocked(5);
      } else {
        const flicker = window.setInterval(
          () => setLit((cells) => cells.map((on) => (Math.random() < 0.2 ? !on : on))),
          200
        );
        timers.push(flicker);
        for (let i = 1; i <= 5; i++) {
          timers.push(
            window.setTimeout(() => {
              setLocked(i);
              if (i === 5) window.clearInterval(flicker);
            }, i * STEP_MS)
          );
        }
      }
    }
    return () => timers.forEach((t) => (window.clearInterval(t), window.clearTimeout(t)));
  }, [phase, outcome, reduced]);

  const target = outcome ? finalCells(outcome) : null;
  const revealed = phase === "result" && locked === 5 && outcome;
  const color = outcome ? OUTCOME_INFO[outcome].color : undefined;
  const cellOn = (i: number) => (target && i < locked ? target[i]! : phase !== "idle" && lit[i]!);

  return (
    <figure className="nexus-device" data-phase={phase} aria-busy={phase === "waiting"}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Dispositif NEXUS">
        <polygon className="nexus-device__casing" points={hexagon(C, C, 124, 30)} />
        <polygon className="nexus-device__rim" points={hexagon(C, C, 112, 30)} />
        {[0, 1, 2, 3, 4].map((i) => {
          const [x, y] = cellCenter(i);
          const on = cellOn(i);
          const final = target && i < locked;
          return (
            <polygon
              key={i}
              className="nexus-device__cell"
              data-on={on}
              points={hexagon(x, y, CELL_RADIUS, 30)}
              style={
                on
                  ? { fill: final ? color : "var(--nx-accent)", opacity: final ? 1 : 0.55 }
                  : undefined
              }
            />
          );
        })}
        <circle
          className="nexus-device__core"
          cx={C}
          cy={C}
          r={30}
          data-active={phase !== "idle"}
        />
        {revealed && (
          <text className="nexus-device__count" x={C} y={C}>
            {OUTCOME_INFO[outcome].cells}
          </text>
        )}
      </svg>
      <figcaption aria-live="polite">
        {revealed && (
          <>
            <strong style={{ color }}>{OUTCOME_INFO[outcome].label}</strong>
            <span>{OUTCOME_INFO[outcome].effect}</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
