import { useState } from "react";
import { ARCHETYPES, type Archetype, type Specialization } from "../domain/archetypes";
import { ATTRIBUTES, type Attribute } from "../domain/attributes";
import {
  CATALOG_MAX_DESCRIPTION,
  CATALOG_MAX_NAME,
  overridesFromDraft,
  type CatalogOverrides
} from "../domain/catalog-overrides";
import {
  localize,
  archetypeDescription,
  archetypeName,
  attributeName,
  defaultArchetypeDescription,
  defaultArchetypeName
} from "../i18n";

type Entry = Archetype | Specialization;
type Draft = Record<string, { name: string; description: string }>;

const ENTRIES: readonly Entry[] = ARCHETYPES.flatMap((a) => [a, ...a.specializations]);
const BY_ID = new Map(ENTRIES.map((e) => [e.id, e]));

const shown = (e: Entry) => ({ name: archetypeName(e), description: archetypeDescription(e) });
const original = (e: Entry) => ({
  name: defaultArchetypeName(e),
  description: defaultArchetypeDescription(e)
});

/** Brouillon de l'éditeur : textes affichés actuellement, pour chaque archétype et spécialisation. */
export const draftFromCatalog = (): Draft =>
  Object.fromEntries(ENTRIES.map((e) => [e.id, shown(e)]));

/** Remplacements à enregistrer : seuls les textes différents de l'origine sont gardés. */
export const overridesToSave = (draft: Draft): CatalogOverrides =>
  overridesFromDraft(draft, (id) => {
    const entry = BY_ID.get(id);
    return entry ? original(entry) : { name: "", description: "" };
  });

export interface CatalogProps {
  /** MJ : crayon d'édition des noms et descriptions. */
  canEdit?: boolean;
  onSave?: (overrides: CatalogOverrides) => Promise<unknown>;
}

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

export function ArchetypeCatalog({ canEdit = false, onSave }: CatalogProps) {
  const [query, setQuery] = useState("");
  const [archetypeId, setArchetypeId] = useState("");
  const [dominant, setDominant] = useState<Attribute | "">("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const groups = filterCatalog(query, archetypeId, dominant);
  const editing = canEdit && draft !== null;

  const update = (id: string, field: "name" | "description", value: string) =>
    setDraft((d) => (d && d[id] ? { ...d, [id]: { ...d[id], [field]: value } } : d));
  const reset = (e: Entry) => setDraft((d) => (d ? { ...d, [e.id]: original(e) } : d));
  const resetAll = () =>
    setDraft(Object.fromEntries(ENTRIES.map((e) => [e.id, original(e)])) as Draft);
  const save = async () => {
    if (!draft || !onSave) return;
    setSaving(true);
    try {
      await onSave(overridesToSave(draft));
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const name = (e: Entry) =>
    editing ? (
      <input
        type="text"
        className="nexus-catalog__name"
        aria-label={localize("NEXUS.Catalog.Edit.Name")}
        maxLength={CATALOG_MAX_NAME}
        value={draft[e.id]?.name ?? ""}
        onChange={(ev) => update(e.id, "name", ev.target.value)}
      />
    ) : (
      archetypeName(e)
    );
  const description = (e: Entry, muted = false) =>
    editing ? (
      <textarea
        className="nexus-catalog__description"
        aria-label={localize("NEXUS.Catalog.Edit.Description")}
        maxLength={CATALOG_MAX_DESCRIPTION}
        rows={2}
        value={draft[e.id]?.description ?? ""}
        onChange={(ev) => update(e.id, "description", ev.target.value)}
      />
    ) : muted ? (
      <p className="nexus-muted">{archetypeDescription(e)}</p>
    ) : (
      archetypeDescription(e)
    );
  const resetButton = (e: Entry) =>
    editing && (
      <button
        type="button"
        className="nexus-icon-button"
        title={localize("NEXUS.Catalog.Edit.Reset")}
        aria-label={localize("NEXUS.Catalog.Edit.Reset")}
        onClick={() => reset(e)}
      >
        <i className="fa-solid fa-rotate-left" inert />
      </button>
    );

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
        {canEdit && !editing && (
          <button
            type="button"
            className="nexus-icon-button"
            title={localize("NEXUS.Catalog.Edit.Start")}
            aria-label={localize("NEXUS.Catalog.Edit.Start")}
            onClick={() => setDraft(draftFromCatalog())}
          >
            <i className="fa-solid fa-pen" inert />
          </button>
        )}
      </div>
      {editing && (
        <div className="nexus-catalog__toolbar">
          <span className="nexus-muted">{localize("NEXUS.Catalog.Edit.Hint")}</span>
          <button type="button" onClick={resetAll} disabled={saving}>
            {localize("NEXUS.Catalog.Edit.ResetAll")}
          </button>
          <button type="button" onClick={() => setDraft(null)} disabled={saving}>
            {localize("NEXUS.Catalog.Edit.Cancel")}
          </button>
          <button
            type="button"
            className="nexus-primary"
            onClick={() => void save()}
            disabled={saving}
          >
            {localize("NEXUS.Catalog.Edit.Save")}
          </button>
        </div>
      )}
      {groups.length === 0 && <p className="nexus-muted">{localize("NEXUS.Catalog.Empty")}</p>}
      {groups.map(({ archetype, specializations }) => (
        <article key={archetype.id} className="nexus-card">
          <h2>
            {name(archetype)}{" "}
            <span className="nexus-mono nexus-muted">{archetype.attributes.join(" · ")}</span>
            {resetButton(archetype)}
          </h2>
          {description(archetype, true)}
          <table className="nexus-table">
            <thead>
              <tr>
                <th>{localize("NEXUS.Catalog.Dominant")}</th>
                <th>{localize("NEXUS.Sheet.Specialization")}</th>
                <th>{localize("NEXUS.Catalog.Description")}</th>
                {editing && <th />}
              </tr>
            </thead>
            <tbody>
              {specializations.map((s) => (
                <tr key={s.id}>
                  <td className="nexus-mono">{s.dominant}</td>
                  <td>{name(s)}</td>
                  <td>{description(s)}</td>
                  {editing && <td>{resetButton(s)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      ))}
    </section>
  );
}
