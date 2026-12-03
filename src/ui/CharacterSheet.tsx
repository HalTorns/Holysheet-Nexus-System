import { useState } from "react";
import type { Attributes } from "../domain/attributes";
import { resolveCharacterProfile } from "../domain/character-profile";
import { localize } from "../i18n";
import { AttributeEditor } from "./AttributeEditor";
import { AttributeRadar } from "./AttributeRadar";

interface Draft {
  name: string;
  img: string;
  age: number;
  origin: string;
  attributes: Attributes;
}

const snapshot = (actor: Actor.Implementation): Draft => ({
  name: actor.name,
  img: actor.img ?? "",
  age: actor.system.age,
  origin: actor.system.origin,
  attributes: { ...actor.system.attributes } as Attributes
});

const FIELDS = ["name", "img", "age", "origin", "attributes"] as const;
// Comparaison indépendante de l'ordre des clés (le reclassement reconstruit l'objet attributs).
const canon = (value: unknown) =>
  JSON.stringify(value && typeof value === "object" ? Object.entries(value).sort() : value);
const same = (a: unknown, b: unknown) => canon(a) === canon(b);

/**
 * Champs modifiés depuis l'ouverture de l'éditeur, ou `conflicts` si l'un d'eux a aussi changé
 * côté Actor entre-temps (mise à jour distante) : on n'écrase jamais une modification d'autrui.
 */
export function diffDraft(baseline: Draft, draft: Draft, current: Draft) {
  const changed = FIELDS.filter((field) => !same(draft[field], baseline[field]));
  const conflicts = changed.filter((field) => !same(current[field], baseline[field]));
  return { changed, conflicts };
}

export function CharacterSheet({
  actor,
  editable,
  onOpenCatalog
}: {
  actor: Actor.Implementation;
  editable: boolean;
  onOpenCatalog: () => void;
}) {
  const [edit, setEdit] = useState<{ baseline: Draft; draft: Draft } | null>(null);
  const editing = editable && edit !== null;

  const startEditing = () => {
    const baseline = snapshot(actor);
    setEdit({ baseline, draft: baseline });
  };

  const setDraft = (draft: Draft) => setEdit((e) => e && { ...e, draft });

  const save = async () => {
    if (!edit) return;
    const { changed, conflicts } = diffDraft(edit.baseline, edit.draft, snapshot(actor));
    if (conflicts.length) {
      ui.notifications?.warn(localize("NEXUS.Edit.Conflict"));
      return;
    }
    if (!changed.length) return setEdit(null);
    const { name, img, age, origin, attributes } = edit.draft;
    const has = (field: (typeof FIELDS)[number]) => changed.includes(field);
    try {
      // Une seule mise à jour ; les cinq rangs partent toujours ensemble.
      await actor.update({
        ...(has("name") && { name: name.trim() || actor.name }),
        ...(has("img") && { img }),
        system: {
          ...(has("age") && { age }),
          ...(has("origin") && { origin }),
          ...(has("attributes") && { attributes })
        }
      });
      setEdit(null);
    } catch (error) {
      ui.notifications?.error(error instanceof Error ? error.message : String(error));
    }
  };

  // Le choix d'image reste dans le brouillon : ignoré si l'édition a été annulée entre-temps.
  const pickPortrait = () => {
    const FilePicker = foundry.applications.apps.FilePicker.implementation;
    void new FilePicker({
      type: "image",
      current: edit?.draft.img || undefined,
      callback: (path: string) => setEdit((e) => e && { ...e, draft: { ...e.draft, img: path } })
    }).render({ force: true });
  };

  return (
    <section className="nexus-sheet">
      <header className="nexus-sheet__header">
        <span className="nexus-mono">NEXUS SYSTEM</span>
        <span className="nexus-sheet__tools">
          <span className="nexus-mono">{localize("NEXUS.Sheet.Title")}</span>
          <button
            type="button"
            className="nexus-icon-button"
            title={localize("NEXUS.Catalog.Open")}
            aria-label={localize("NEXUS.Catalog.Open")}
            onClick={onOpenCatalog}
          >
            <i className="fa-solid fa-book-open" inert />
          </button>
          {editable && !editing && (
            <button
              type="button"
              className="nexus-icon-button"
              title={localize("NEXUS.Edit.Open")}
              aria-label={localize("NEXUS.Edit.Open")}
              onClick={startEditing}
            >
              <i className="fa-solid fa-gear" inert />
            </button>
          )}
        </span>
      </header>

      {editing ? (
        <EditView
          draft={edit.draft}
          onChange={setDraft}
          onSave={save}
          onCancel={() => setEdit(null)}
          onPickPortrait={pickPortrait}
        />
      ) : (
        <ConsultView actor={actor} />
      )}
    </section>
  );
}

function ConsultView({ actor }: { actor: Actor.Implementation }) {
  const { age, origin, attributes } = actor.system;
  const { archetype, specialization } = actor.system.profile;
  const subtitle = [`${age} ${localize("NEXUS.Sheet.Years")}`, origin].filter(Boolean).join(" · ");
  return (
    <div className="nexus-sheet__body">
      <img className="nexus-portrait" src={actor.img ?? ""} alt={actor.name} />
      <div className="nexus-sheet__identity">
        <h1 className="nexus-name">{actor.name}</h1>
        <p className="nexus-muted">{subtitle}</p>
        <article className="nexus-card">
          <h2 className="nexus-mono">{localize("NEXUS.Sheet.Archetype")}</h2>
          <h3>{archetype.name}</h3>
          <p>{archetype.description}</p>
        </article>
        <article className="nexus-card">
          <h2 className="nexus-mono">{localize("NEXUS.Sheet.Specialization")}</h2>
          <h3>{specialization.name}</h3>
          <p>{specialization.description}</p>
        </article>
      </div>
      <div className="nexus-sheet__profile">
        <h2 className="nexus-mono">{localize("NEXUS.Sheet.Profile")}</h2>
        <AttributeRadar values={attributes as Attributes} title={localize("NEXUS.Sheet.Profile")} />
      </div>
    </div>
  );
}

function EditView({
  draft,
  onChange,
  onSave,
  onCancel,
  onPickPortrait
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onCancel: () => void;
  onPickPortrait: () => void;
}) {
  const preview = resolveCharacterProfile(draft.attributes);
  return (
    // Pas de <form> : la fiche Foundry en est déjà un, et sa soumission relancerait un update.
    <div
      className="nexus-sheet__body nexus-edit"
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
          event.preventDefault();
          onSave();
        }
      }}
    >
      <button
        type="button"
        className="nexus-portrait nexus-portrait--button"
        title={localize("NEXUS.Edit.Portrait")}
        onClick={onPickPortrait}
      >
        <img src={draft.img} alt={localize("NEXUS.Edit.Portrait")} />
      </button>
      <div className="nexus-sheet__identity">
        <label className="nexus-field">
          <span className="nexus-mono">{localize("NEXUS.Edit.Name")}</span>
          <input
            type="text"
            value={draft.name}
            onChange={(e) => onChange({ ...draft, name: e.target.value })}
          />
        </label>
        <label className="nexus-field">
          <span className="nexus-mono">{localize("NEXUS.Sheet.Age")}</span>
          <input
            type="number"
            min={0}
            step={1}
            value={draft.age}
            onChange={(e) =>
              onChange({ ...draft, age: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })
            }
          />
        </label>
        <label className="nexus-field">
          <span className="nexus-mono">{localize("NEXUS.Sheet.Origin")}</span>
          <input
            type="text"
            value={draft.origin}
            onChange={(e) => onChange({ ...draft, origin: e.target.value })}
          />
        </label>
      </div>
      <div className="nexus-sheet__profile">
        <h2 className="nexus-mono">{localize("NEXUS.Edit.Ranking")}</h2>
        <AttributeEditor
          values={draft.attributes}
          onChange={(attributes) => onChange({ ...draft, attributes })}
        />
        <p className="nexus-muted nexus-hint">{localize("NEXUS.Edit.RankingHint")}</p>
        <p className="nexus-preview">
          {preview.archetype.name} / {preview.specialization.name}
        </p>
        <div className="nexus-actions">
          <button type="button" onClick={onCancel}>
            {localize("NEXUS.Edit.Cancel")}
          </button>
          <button type="button" className="nexus-primary" onClick={onSave}>
            {localize("NEXUS.Edit.Save")}
          </button>
        </div>
      </div>
    </div>
  );
}
