import { useRef, useState } from "react";
import type { Attributes } from "../domain/attributes";
import { resolveCharacterProfile } from "../domain/character-profile";
import { localize, archetypeDescription, archetypeName } from "../i18n";
import { AttributeEditor } from "./AttributeEditor";
import { AttributeRadar } from "./AttributeRadar";
import { Inventory } from "./Inventory";
import { diffDraft, session, type Draft, type EditSession, type Field } from "./edit-session";

const snapshot = (actor: Actor.Implementation): Draft => ({
  name: actor.name,
  img: actor.img ?? "",
  age: actor.system.age,
  origin: actor.system.origin,
  attributes: { ...actor.system.attributes } as Attributes
});

let nextSessionId = 0;

export function CharacterSheet({
  actor,
  editable,
  onOpenCatalog
}: {
  actor: Actor.Implementation;
  editable: boolean;
  onOpenCatalog: () => void;
}) {
  const [edit, setEdit] = useState<EditSession | null>(null);
  const inFlight = useRef(false); // garde synchrone contre les doubles clics
  const editing = editable && edit !== null;

  const startEditing = () => setEdit(session.start(++nextSessionId, snapshot(actor)));
  const setDraft = (draft: Draft) => setEdit((s) => session.change(s, draft));

  const save = async () => {
    if (!edit || edit.saving || inFlight.current) return;
    const { id, baseline, draft } = edit;
    const { changed, conflicts } = diffDraft(baseline, draft, snapshot(actor));
    if (conflicts.length) {
      ui.notifications?.warn(localize("NEXUS.Edit.Conflict"));
      return;
    }
    if (!changed.length) return setEdit((s) => session.endSave(s, id, true));
    const has = (field: Field) => changed.includes(field);
    inFlight.current = true;
    setEdit((s) => session.beginSave(s, id));
    let ok = false;
    try {
      // Une seule mise à jour ; les cinq rangs partent toujours ensemble.
      await actor.update({
        ...(has("name") && { name: draft.name.trim() || actor.name }),
        ...(has("img") && { img: draft.img }),
        system: {
          ...(has("age") && { age: draft.age }),
          ...(has("origin") && { origin: draft.origin }),
          ...(has("attributes") && { attributes: draft.attributes })
        }
      });
      ok = true;
    } catch (error) {
      ui.notifications?.error(error instanceof Error ? error.message : String(error));
    } finally {
      inFlight.current = false;
      setEdit((s) => session.endSave(s, id, ok));
    }
  };

  // Le choix d'image ne vaut que pour la session qui a ouvert le sélecteur.
  const pickPortrait = () => {
    if (!edit) return;
    const { id } = edit;
    const FilePicker = foundry.applications.apps.FilePicker.implementation;
    void new FilePicker({
      type: "image",
      current: edit.draft.img || undefined,
      callback: (path: string) => setEdit((s) => session.pickImage(s, id, path))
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
          saving={edit.saving}
          onChange={setDraft}
          onSave={save}
          onCancel={() => setEdit(session.cancel)}
          onPickPortrait={pickPortrait}
        />
      ) : (
        <ConsultView actor={actor} />
      )}
      <Inventory actor={actor} editable={editable} />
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
          <h3>{archetypeName(archetype)}</h3>
          <p>{archetypeDescription(archetype)}</p>
        </article>
        <article className="nexus-card">
          <h2 className="nexus-mono">{localize("NEXUS.Sheet.Specialization")}</h2>
          <h3>{archetypeName(specialization)}</h3>
          <p>{archetypeDescription(specialization)}</p>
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
  saving,
  onChange,
  onSave,
  onCancel,
  onPickPortrait
}: {
  draft: Draft;
  saving: boolean;
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onCancel: () => void;
  onPickPortrait: () => void;
}) {
  const preview = resolveCharacterProfile(draft.attributes);
  return (
    // Pas de <form> : la fiche Foundry en est déjà un ; fieldset désactivé pendant l'enregistrement.
    <fieldset
      className="nexus-sheet__body nexus-edit"
      disabled={saving}
      aria-busy={saving}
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
          {archetypeName(preview.archetype)} / {archetypeName(preview.specialization)}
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
    </fieldset>
  );
}
