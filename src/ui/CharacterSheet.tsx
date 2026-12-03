import { localize } from "../i18n";

export function CharacterSheet({ actor }: { actor: Actor.Implementation }) {
  const { age, origin } = actor.system;
  return (
    <section className="nexus-sheet">
      <header className="nexus-sheet__header">
        <span className="nexus-mono">NEXUS SYSTEM</span>
        <span className="nexus-mono">{localize("NEXUS.Sheet.Title")}</span>
      </header>
      <h1>{actor.name}</h1>
      <p>
        {localize("NEXUS.Sheet.Age")} : {age} · {localize("NEXUS.Sheet.Origin")} : {origin || "—"}
      </p>
      <p className="nexus-muted">{localize("NEXUS.Sheet.Placeholder")}</p>
    </section>
  );
}
