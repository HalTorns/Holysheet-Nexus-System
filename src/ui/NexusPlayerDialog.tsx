import { useRef, useState } from "react";
import { ATTRIBUTE_INFO } from "../domain/attributes";
import type { PublicRequest } from "../foundry/services/requests";
import { localize } from "../i18n";
import { NexusDevice, type DevicePhase } from "./NexusDevice";

const L = (key: string) => localize(`NEXUS.Player.${key}`);

export function NexusPlayerDialog({
  view,
  gmActive,
  onActivate
}: {
  view: PublicRequest | undefined;
  gmActive: boolean;
  onActivate: () => Promise<void>;
}) {
  const [activating, setActivating] = useState(false);
  // Déjà résolue à l'ouverture (reconnexion) : révélation immédiate, aucun nouveau tirage.
  const resolvedAtMount = useRef(view?.status === "resolved");

  if (!view) return <p className="nexus-muted nexus-player">{L("Loading")}</p>;

  const pending = view.status === "pending";
  const phase: DevicePhase =
    view.status === "resolved"
      ? "result"
      : view.status === "resolving" || (pending && activating)
        ? "waiting"
        : "idle";

  const activate = async () => {
    if (activating || !pending) return; // double clic ignoré
    setActivating(true);
    try {
      await onActivate();
    } catch (error) {
      setActivating(false);
      ui.notifications?.error(error instanceof Error ? error.message : String(error));
    }
  };

  const domains = [view.archetypeName, view.specializationName].filter(Boolean).join(" · ");

  return (
    <section className="nexus-player">
      <header>
        <span className="nexus-mono">{view.actorName}</span>
        <p className="nexus-player__action">{view.action}</p>
        <p>
          <span className="nexus-mono">{L("Attribute")}</span> {ATTRIBUTE_INFO[view.attribute].name}
        </p>
        {domains && (
          <p>
            <span className="nexus-mono">{L("Domains")}</span> {domains}
          </p>
        )}
      </header>

      <NexusDevice
        phase={phase}
        outcome={view.outcome ?? undefined}
        instant={resolvedAtMount.current}
      />

      {view.status === "cancelled" ? (
        <p className="nexus-warning">{L("Cancelled")}</p>
      ) : (
        pending && (
          <div className="nexus-actions">
            {!gmActive && <p className="nexus-warning">{L("GMOffline")}</p>}
            <button
              type="button"
              className="nexus-primary"
              disabled={!gmActive || activating}
              onClick={activate}
            >
              {L("Activate")}
            </button>
          </div>
        )
      )}
    </section>
  );
}
