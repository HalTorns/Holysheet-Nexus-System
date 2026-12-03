import { useEffect, useRef, useState } from "react";
import { ATTRIBUTES, ATTRIBUTE_INFO, type Attribute } from "../domain/attributes";
import { OUTCOME_INFO } from "../domain/nexus-engine";
import type { HudState, SetupPatch } from "../foundry/services/hud-state";
import { localize } from "../i18n";
import { NexusDevice, type DevicePhase } from "./NexusDevice";
import { NexusDevicePreview } from "./NexusDevicePreview";

const L = (key: string) => localize(`NEXUS.Hud.${key}`);

export interface HudProps {
  hud: HudState;
  isGM: boolean;
  /** Ce client est le MJ actif : seul autorisé à régler et armer. */
  authority: boolean;
  /** Ce client est le MJ qui a armé le jet courant. */
  isArmingGM: boolean;
  /** Le MJ qui a armé est connecté (sinon le tirage est suspendu). */
  gmOnline: boolean;
  /** Personnage qui lancerait le jet depuis ce client (null : aucun). */
  myActorName: string | null;
  userName: (id: string) => string;
  /** MJ seulement : seuil de chaque personnage de joueur pour le réglage courant. */
  thresholds: { userId: string; actorName: string; threshold: number }[];
  /** MJ seulement : D100 et seuil du jet affiché, une fois tiré. */
  lastPrivate: { roll: number; threshold: number } | null;
  /** MJ qui a armé : jet lancé mais jamais tiré (coupure) → réarmer. */
  interrupted: boolean;
  collapsed: boolean;
  onToggle: () => void;
  onSetup: (patch: SetupPatch) => Promise<unknown>;
  onArm: () => Promise<unknown>;
  onDisarm: () => Promise<unknown>;
  onLaunch: () => Promise<unknown>;
}

const run = (action: () => Promise<unknown>) => () =>
  void action().catch((error: unknown) =>
    ui.notifications?.error(error instanceof Error ? error.message : String(error))
  );

export function NexusHud(props: HudProps) {
  const { hud, isGM, authority, gmOnline, myActorName, collapsed } = props;
  const [launching, setLaunching] = useState<string | null>(null); // armement pour lequel j'ai cliqué
  const rollingSeen = useRef<string | null>(null);

  const current = hud.result && hud.result.armId === hud.armId ? hud.result : null;
  const rolling = hud.rolling && hud.rolling.armId === hud.armId ? hud.rolling : null;
  const phase: DevicePhase = current
    ? "result"
    : rolling || launching === hud.armId
      ? "waiting"
      : "idle";
  if (phase === "waiting") rollingSeen.current = hud.armId;
  // Résultat déjà connu à l'ouverture (rechargement) : révélation immédiate, sans animation.
  const instant = !!current && rollingSeen.current !== hud.armId;

  const canLaunch =
    hud.armed &&
    !!myActorName &&
    gmOnline &&
    (!isGM || props.isArmingGM) && // en MJ, seul celui qui a armé lance (il tire le dé)
    launching !== hud.armId &&
    !rolling;

  // Mon lancement n'a pas été retenu (refusé par le MJ) : le jet reste armé, je peux recliquer.
  const stuck = launching === hud.armId && hud.armed && !rolling;
  useEffect(() => {
    if (!stuck) return;
    const timer = window.setTimeout(() => {
      setLaunching(null);
      ui.notifications?.warn(L("Refused"));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [stuck]);
  const launch = () => {
    if (!canLaunch) return; // double clic ignoré
    setLaunching(hud.armId);
    props.onLaunch().catch((error: unknown) => {
      setLaunching(null);
      ui.notifications?.error(error instanceof Error ? error.message : String(error));
    });
  };

  const status = current
    ? `${current.actorName} : ${OUTCOME_INFO[current.outcome].label}`
    : rolling
      ? `${L("RolledBy")} ${rolling.actorName}…`
      : hud.armed
        ? gmOnline
          ? L("Armed")
          : L("GMOffline")
        : L("Disarmed");

  const domains = [hud.archetype && L("Archetype"), hud.specialization && L("Specialization")]
    .filter(Boolean)
    .join(" + ");

  return (
    <section className="nexus nexus-hud" data-collapsed={collapsed} aria-label="NEXUS">
      <header className="nexus-hud__header">
        <span className="nexus-mono">NEXUS</span>
        <span className="nexus-hud__status" aria-live="polite">
          {status}
        </span>
        <button
          type="button"
          className="nexus-icon-button"
          aria-expanded={!collapsed}
          title={collapsed ? L("Expand") : L("Collapse")}
          aria-label={collapsed ? L("Expand") : L("Collapse")}
          onClick={props.onToggle}
        >
          <i className={`fa-solid fa-chevron-${collapsed ? "up" : "down"}`} inert />
        </button>
      </header>

      {!collapsed && (
        <div className="nexus-hud__body">
          {authority ? (
            <fieldset className="nexus-hud__setup">
              <select
                aria-label={L("Attribute")}
                value={hud.attribute}
                onChange={(e) =>
                  run(() => props.onSetup({ attribute: e.target.value as Attribute }))()
                }
              >
                {ATTRIBUTES.map((a) => (
                  <option key={a} value={a}>
                    {ATTRIBUTE_INFO[a].name}
                  </option>
                ))}
              </select>
              <label>
                <input
                  type="checkbox"
                  checked={hud.archetype}
                  onChange={(e) => run(() => props.onSetup({ archetype: e.target.checked }))()}
                />{" "}
                {L("Archetype")} (+10)
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={hud.specialization}
                  onChange={(e) => run(() => props.onSetup({ specialization: e.target.checked }))()}
                />{" "}
                {L("Specialization")} (+10)
              </label>
              <div className="nexus-actions">
                <button type="button" className="nexus-primary" onClick={run(props.onArm)}>
                  {hud.armId ? L("Rearm") : L("Arm")}
                </button>
                <button type="button" disabled={!hud.armed} onClick={run(props.onDisarm)}>
                  {L("Disarm")}
                </button>
              </div>
              {props.thresholds.length > 0 && (
                <p className="nexus-muted nexus-hud__thresholds">
                  {L("Thresholds")} :{" "}
                  {props.thresholds.map((t) => `${t.actorName} ${t.threshold}`).join(" · ")}
                </p>
              )}
            </fieldset>
          ) : (
            <p className="nexus-hud__summary">
              <strong>{ATTRIBUTE_INFO[hud.attribute].name}</strong>
              {domains && ` · ${domains}`}
            </p>
          )}

          {isGM && !authority && <p className="nexus-warning">{L("NotAuthority")}</p>}

          <NexusDevice key={hud.armId} phase={phase} outcome={current?.outcome} instant={instant} />

          {isGM && props.lastPrivate && (
            <p className="nexus-muted nexus-mono">
              D100 {props.lastPrivate.roll} / {L("Threshold")} {props.lastPrivate.threshold}
            </p>
          )}
          {props.interrupted && <p className="nexus-warning">{L("Interrupted")}</p>}

          <div className="nexus-actions nexus-hud__launch">
            <button type="button" className="nexus-primary" disabled={!canLaunch} onClick={launch}>
              {L("Launch")}
              {myActorName && ` (${myActorName})`}
            </button>
          </div>
          {!myActorName && (
            <p className="nexus-muted nexus-hud__hint">
              {isGM ? L("NoTokenGM") : L("NoCharacter")}
            </p>
          )}

          {isGM && <NexusDevicePreview />}
        </div>
      )}
    </section>
  );
}
