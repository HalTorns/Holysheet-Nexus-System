import { useEffect, useState, type CSSProperties } from "react";
import { ATTRIBUTES, ATTRIBUTE_INFO, type Attribute, type Mastery } from "../domain/attributes";
import {
  OUTCOMES,
  OUTCOME_INFO,
  calculateThreshold,
  outcomeDistribution,
  type NexusOutcome
} from "../domain/nexus-engine";
import type { NexusRequest } from "../foundry/services/requests";
import { localize } from "../i18n";
import { NexusDevice, type DevicePhase } from "./NexusDevice";

export interface Recipient {
  id: string;
  name: string;
  active: boolean;
}

export interface GMPanelProps {
  actors: Actor.Stored[];
  recipientsFor: (actor: Actor.Stored) => Recipient[];
  userName: (id: string) => string;
  requests: NexusRequest[];
  /** Ce client est le MJ actif : seul autorisé à créer et résoudre des jets. */
  authority: boolean;
  onCreate: (input: {
    actor: Actor.Stored;
    recipientId: string;
    action: string;
    attribute: Attribute;
    archetypeApplicable: boolean;
    specializationApplicable: boolean;
  }) => Promise<unknown>;
  onCancel: (id: string) => Promise<unknown>;
  /** Seul le MJ créateur annule (ou un autre MJ si le créateur est hors ligne). */
  canCancel: (request: NexusRequest) => boolean;
}

const L = (key: string) => localize(`NEXUS.GM.${key}`);

export function NexusGMPanel(props: GMPanelProps) {
  return (
    <section className="nexus-gm">
      <RequestForm {...props} />
      <RequestList {...props} />
      <DevicePreview />
    </section>
  );
}

function RequestForm({ actors, recipientsFor, authority, onCreate }: GMPanelProps) {
  // Brouillon local au panneau (spec §10).
  const [actorId, setActorId] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [action, setAction] = useState("");
  const [attribute, setAttribute] = useState<Attribute>("FOR");
  const [archetype, setArchetype] = useState(false);
  const [specialization, setSpecialization] = useState(false);
  const [sending, setSending] = useState(false);

  const actor = actors.find((a) => a.id === actorId) ?? actors[0];
  const recipients = actor ? recipientsFor(actor) : [];
  const recipient = recipients.find((r) => r.id === recipientId) ?? recipients[0];
  const mastery = actor ? (actor.system.attributes[attribute] as Mastery) : null;
  const threshold =
    mastery &&
    calculateThreshold({
      mastery,
      archetypeApplicable: archetype,
      specializationApplicable: specialization
    });
  const canSend = authority && !!actor && !!recipient && !!action.trim() && !sending;

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    try {
      await onCreate({
        actor,
        recipientId: recipient.id,
        action,
        attribute,
        archetypeApplicable: archetype,
        specializationApplicable: specialization
      });
      setAction("");
      setArchetype(false);
      setSpecialization(false);
    } catch (error) {
      ui.notifications?.error(error instanceof Error ? error.message : String(error));
    } finally {
      setSending(false);
    }
  };

  if (!actors.length) return <p className="nexus-muted">{L("NoActors")}</p>;
  const profile = actor?.system.profile;

  return (
    <fieldset className="nexus-gm__form" disabled={sending}>
      <legend className="nexus-mono">{L("NewRequest")}</legend>
      {!authority && <p className="nexus-warning">{L("NotAuthority")}</p>}
      <div className="nexus-gm__row">
        <label className="nexus-field">
          <span className="nexus-mono">{L("Actor")}</span>
          <select value={actor?.id ?? ""} onChange={(e) => setActorId(e.target.value)}>
            {actors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label className="nexus-field">
          <span className="nexus-mono">{L("Recipient")}</span>
          <select value={recipient?.id ?? ""} onChange={(e) => setRecipientId(e.target.value)}>
            {recipients.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
                {r.active ? "" : ` (${L("Offline")})`}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!recipients.length && <p className="nexus-warning">{L("NoRecipient")}</p>}
      <label className="nexus-field">
        <span className="nexus-mono">{L("Action")}</span>
        <textarea rows={2} value={action} onChange={(e) => setAction(e.target.value)} />
      </label>
      <div className="nexus-gm__row">
        <label className="nexus-field">
          <span className="nexus-mono">{L("Attribute")}</span>
          <select value={attribute} onChange={(e) => setAttribute(e.target.value as Attribute)}>
            {ATTRIBUTES.map((a) => (
              <option key={a} value={a}>
                {ATTRIBUTE_INFO[a].name} ({actor?.system.attributes[a]})
              </option>
            ))}
          </select>
        </label>
        <div className="nexus-gm__bonuses">
          <label>
            <input
              type="checkbox"
              checked={archetype}
              onChange={(e) => {
                setArchetype(e.target.checked);
                if (!e.target.checked) setSpecialization(false); // la spécialisation exige l'archétype
              }}
            />{" "}
            {L("ArchetypeBonus")} : {profile?.archetype.name} (+10)
          </label>
          <label>
            <input
              type="checkbox"
              checked={specialization}
              disabled={!archetype}
              onChange={(e) => setSpecialization(e.target.checked)}
            />{" "}
            {L("SpecializationBonus")} : {profile?.specialization.name} (+10)
          </label>
        </div>
      </div>
      {threshold !== null && threshold !== undefined && <Distribution threshold={threshold} />}
      <div className="nexus-actions">
        <button type="button" className="nexus-primary" disabled={!canSend} onClick={send}>
          {L("Send")}
        </button>
      </div>
    </fieldset>
  );
}

function Distribution({ threshold }: { threshold: number }) {
  const distribution = outcomeDistribution(threshold);
  return (
    <div className="nexus-gm__threshold">
      <p>
        <span className="nexus-mono">{L("Threshold")}</span>{" "}
        <strong className="nexus-gm__value">{threshold}</strong>
      </p>
      <ul className="nexus-distribution" aria-label={L("Distribution")}>
        {[...OUTCOMES].reverse().map((o) => (
          <li key={o} style={{ "--nx-outcome": OUTCOME_INFO[o].color } as CSSProperties}>
            <span>{OUTCOME_INFO[o].label}</span>
            <span className="nexus-distribution__bar" style={{ width: `${distribution[o]}%` }} />
            <span className="nexus-mono">{distribution[o]} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RequestList({ requests, userName, onCancel, canCancel }: GMPanelProps) {
  const sorted = [...requests].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <section className="nexus-gm__list">
      <h2 className="nexus-mono">{L("Requests")}</h2>
      {!sorted.length && <p className="nexus-muted">{L("NoRequests")}</p>}
      <ul>
        {sorted.map((r) => {
          const info = r.outcome && OUTCOME_INFO[r.outcome];
          const open = canCancel(r);
          return (
            <li key={r.id} className="nexus-gm__request" data-status={r.status}>
              <div>
                <strong>{r.actorName}</strong> → {userName(r.recipientId)} ·{" "}
                {ATTRIBUTE_INFO[r.attribute].name} · {L("Threshold")} {r.threshold}
                <p className="nexus-muted">{r.action}</p>
                {r.status === "resolving" && <p className="nexus-warning">{L("Interrupted")}</p>}
              </div>
              <div className="nexus-gm__status">
                {info ? (
                  <span style={{ color: info.color }}>
                    {info.label} · D100 {r.roll}
                  </span>
                ) : (
                  <span className="nexus-mono">{L(`Status.${r.status}`)}</span>
                )}
                {open && (
                  <button type="button" onClick={() => void onCancel(r.id)}>
                    {L("Cancel")}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Prévisualisation déterministe des cinq résultats, sans jet (spec §9). */
function DevicePreview() {
  const [outcome, setOutcome] = useState<NexusOutcome | null>(null);
  const [phase, setPhase] = useState<DevicePhase>("idle");
  const [run, setRun] = useState(0);

  const play = (o: NexusOutcome) => {
    setOutcome(o);
    setPhase("waiting");
    setRun((n) => n + 1);
  };

  // Courte fluctuation avant le résultat ; minuteur annulé si l'on rejoue ou ferme le panneau.
  useEffect(() => {
    if (!run) return;
    const timer = window.setTimeout(() => setPhase("result"), 800);
    return () => window.clearTimeout(timer);
  }, [run]);

  return (
    <details className="nexus-gm__preview">
      <summary className="nexus-mono">{L("Preview")}</summary>
      <div className="nexus-actions">
        {OUTCOMES.map((o) => (
          <button key={o} type="button" onClick={() => play(o)}>
            {OUTCOME_INFO[o].label}
          </button>
        ))}
      </div>
      <NexusDevice key={run} phase={phase} outcome={outcome ?? undefined} />
    </details>
  );
}
