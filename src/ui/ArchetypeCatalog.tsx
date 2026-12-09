import { useState } from "react";
import { ARCHETYPES } from "../domain/archetypes";
import { ATTRIBUTES, type Attribute } from "../domain/attributes";
import { localize, archetypeDescription, archetypeName, attributeName } from "../i18n";

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Les 30 spécialisations sous leurs 10 archétypes, filtrables. Même source que la fiche. */
export function filterCatalog(query: string, archetypeId: string, dominant: Attribute | "") {
  const q = normalize(query.trim());
  return ARCHETYPES.filter((a) => !archetypeId || a.id === archetypeId)
    .map((archetype) => ({
      archetype,
      specializations: archetype.specializations.filter(
        (s) =>
          (!dominant || s.dominant === dominant) &&
          (!q || normalize(`${archetypeName(s)} ${archetypeName(archetype)}`).includes(q))
      )
    }))
    .filter((group) => group.specializations.length > 0);
}

export function ArchetypeCatalog() {
  const [query, setQuery] = useState("");
  const [archetypeId, setArchetypeId] = useState("");
  const [dominant, setDominant] = useState<Attribute | "">("");
  const groups = filterCatalog(query, archetypeId, dominant);

  return (
    <section className="nexus-catalog">
      <div className="nexus-catalog__filters">
        <input
          type="search"
          placeholder={localize("NEXUS.Catalog.Search")}
          aria-label={localize("NEXUS.Catalog.Search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label={localize("NEXUS.Catalog.Archetype")}
          value={archetypeId}
          onChange={(e) => setArchetypeId(e.target.value)}
        >
          <option value="">{localize("NEXUS.Catalog.AllArchetypes")}</option>
          {ARCHETYPES.map((a) => (
            <option key={a.id} value={a.id}>
              {archetypeName(a)}
            </option>
          ))}
        </select>
        <select
          aria-label={localize("NEXUS.Catalog.Dominant")}
          value={dominant}
          onChange={(e) => setDominant(e.target.value as Attribute | "")}
        >
          <option value="">{localize("NEXUS.Catalog.AllDominants")}</option>
          {ATTRIBUTES.map((key) => (
            <option key={key} value={key}>
              {attributeName(key)}
            </option>
          ))}
        </select>
      </div>
      {groups.length === 0 && <p className="nexus-muted">{localize("NEXUS.Catalog.Empty")}</p>}
      {groups.map(({ archetype, specializations }) => (
        <article key={archetype.id} className="nexus-card">
          <h2>
            {archetypeName(archetype)}{" "}
            <span className="nexus-mono nexus-muted">{archetype.attributes.join(" · ")}</span>
          </h2>
          <p className="nexus-muted">{archetypeDescription(archetype)}</p>
          <table className="nexus-table">
            <thead>
              <tr>
                <th>{localize("NEXUS.Catalog.Dominant")}</th>
                <th>{localize("NEXUS.Sheet.Specialization")}</th>
                <th>{localize("NEXUS.Catalog.Description")}</th>
              </tr>
            </thead>
            <tbody>
              {specializations.map((s) => (
                <tr key={s.id}>
                  <td className="nexus-mono">{s.dominant}</td>
                  <td>{archetypeName(s)}</td>
                  <td>{archetypeDescription(s)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      ))}
    </section>
  );
}
