import { useState } from "react";
import type { Attributes } from "../domain/attributes";
import { resolveCharacterProfile } from "../domain/character-profile";
import { localize } from "../i18n";
import { AttributeEditor } from "./AttributeEditor";
import { AttributeRadar } from "./AttributeRadar";

interface Draft {
  name: string;
  age: number;
  origin: string;
  attributes: Attributes;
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
  const [draft, setDraft] = useState<Draft | null>(null);
  const system = actor.system;
  const editing = editable && draft !== null;

  const startEditing = () =>
    setDraft({
      name: actor.name,
      age: system.age,
      origin: system.origin,
      attributes: { ...system.attributes } as Attributes
    });

  const save = async () => {
    if (!draft) return;
    try {
      // Une seule mise à jour atomique : les cinq rangs partent ensemble.
      await actor.update({
        name: draft.name.trim() || actor.name,
        system: { age: draft.age, origin: draft.origin, attributes: draft.attributes }
      });
      setDraft(null);
    } catch (error) {
      ui.notifications?.error(error instanceof Error ? error.message : String(error));
    }
  };

  const pickPortrait = () => {
    const FilePicker = foundry.applications.apps.FilePicker.implementation;
    void new FilePicker({
      type: "image",
      current: actor.img ?? undefined,
      callback: (path: string) => void actor.update({ img: path })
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
          draft={draft}
          onChange={setDraft}
          onSave={save}
          onCancel={() => setDraft(null)}
          onPickPortrait={pickPortrait}
          img={actor.img}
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
  img,
  onChange,
  onSave,
  onCancel,
  onPickPortrait
}: {
  draft: Draft;
  img: string | null | undefined;
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onCancel: () => void;
  onPickPortrait: () => void;
}) {
  const preview = resolveCharacterProfile(draft.attributes);
  return (
    <form
      className="nexus-sheet__body nexus-edit"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <button
        type="button"
        className="nexus-portrait nexus-portrait--button"
        title={localize("NEXUS.Edit.Portrait")}
        onClick={onPickPortrait}
      >
        <img src={img ?? ""} alt={localize("NEXUS.Edit.Portrait")} />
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
          <button type="submit" className="nexus-primary">
            {localize("NEXUS.Edit.Save")}
          </button>
        </div>
      </div>
    </form>
  );
}
