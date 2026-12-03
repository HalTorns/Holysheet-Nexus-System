import { useEffect, useState } from "react";
import { OUTCOMES, OUTCOME_INFO, type NexusOutcome } from "../domain/nexus-engine";
import { localize } from "../i18n";
import { NexusDevice, type DevicePhase } from "./NexusDevice";

/** Prévisualisation déterministe des cinq résultats, sans jet (spec §9). */
export function NexusDevicePreview() {
  const [outcome, setOutcome] = useState<NexusOutcome | null>(null);
  const [phase, setPhase] = useState<DevicePhase>("idle");
  const [run, setRun] = useState(0);

  const play = (o: NexusOutcome) => {
    setOutcome(o);
    setPhase("waiting");
    setRun((n) => n + 1);
  };

  // Court chenillard d'attente avant le résultat ; minuteur annulé si l'on rejoue ou ferme.
  useEffect(() => {
    if (!run) return;
    const timer = window.setTimeout(() => setPhase("result"), 800);
    return () => window.clearTimeout(timer);
  }, [run]);

  return (
    <details className="nexus-hud__preview">
      <summary className="nexus-mono">{localize("NEXUS.Hud.Preview")}</summary>
      <div className="nexus-actions">
        {OUTCOMES.map((o) => (
          <button key={o} type="button" onClick={() => play(o)}>
            {OUTCOME_INFO[o].label}
          </button>
        ))}
      </div>
      {run > 0 && <NexusDevice key={run} phase={phase} outcome={outcome ?? undefined} />}
    </details>
  );
}
