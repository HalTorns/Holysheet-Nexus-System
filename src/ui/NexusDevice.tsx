import { useEffect, useState } from "react";
import { LOCK_STEP_MS, OUTCOME_INFO, chaseDelays, type NexusOutcome } from "../domain/nexus-engine";
import { chaseMs } from "../foundry/settings";
import { localize, outcomeEffect, outcomeLabel } from "../i18n";

/** idle : éteint · waiting : chenillard en attente du résultat · result : chenillard ralenti, verrouillage, révélation. */
export type DevicePhase = "idle" | "waiting" | "result";

const SIZE = 260;
const C = SIZE / 2;
const CELL_DISTANCE = 72;
const CELL_RADIUS = 28;
const WAIT_STEP_MS = 90;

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

/** Réglage client « Animation du dispositif » : « always » ignore la préférence du système (décision HalTorns). */
const animationOff = () => {
  const mode = game.settings?.get("nexus", "deviceAnimation") ?? "always";
  return mode === "never" || (mode === "auto" && prefersReducedMotion());
};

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
  const [pos, setPos] = useState<number | null>(null); // cellule du chenillard (sens horaire)
  const [locked, setLocked] = useState(0); // nombre de cellules verrouillées (sens horaire)
  const reduced = instant || animationOff();

  useEffect(() => {
    const timers: number[] = [];
    const step = () => setPos((p) => ((p ?? -1) + 1) % 5);
    if (phase === "idle") {
      setPos(null);
      setLocked(0);
    } else if (phase === "waiting") {
      setLocked(0);
      // Chenillard circulaire ; l'animation ne décide de rien.
      if (!reduced) timers.push(window.setInterval(step, WAIT_STEP_MS));
    } else if (outcome) {
      if (reduced) {
        setPos(null);
        setLocked(5);
      } else {
        setLocked(0);
        const CHASE_MS = chaseMs();
        let at = 0;
        for (const d of chaseDelays(CHASE_MS)) timers.push(window.setTimeout(step, (at += d)));
        timers.push(window.setTimeout(() => setPos(null), CHASE_MS));
        for (let i = 1; i <= 5; i++) {
          timers.push(window.setTimeout(() => setLocked(i), CHASE_MS + i * LOCK_STEP_MS));
        }
      }
    }
    return () => timers.forEach((t) => (window.clearInterval(t), window.clearTimeout(t)));
  }, [phase, outcome, reduced]);

  const target = outcome ? finalCells(outcome) : null;
  const revealed = phase === "result" && locked === 5 && outcome;
  const color = outcome ? OUTCOME_INFO[outcome].color : undefined;
  const cellOn = (i: number) => (target && i < locked ? target[i]! : phase !== "idle" && pos === i);

  return (
    <figure className="nexus-device" data-phase={phase} aria-busy={phase === "waiting"}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={localize("NEXUS.Hud.Device")}>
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
            <strong style={{ color }}>{outcomeLabel(outcome)}</strong>
            <span>{outcomeEffect(outcome)}</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
