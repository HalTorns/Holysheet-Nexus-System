import { useRef, useState } from "react";
import { localize } from "../i18n";
import { conflicts, objectUpdate, toQuantity, type ObjectDraft } from "./object-draft";

type ObjectItem = Item.OfType<"object">;

const snapshot = (item: ObjectItem): ObjectDraft => ({
  name: item.name,
  img: item.img ?? "",
  quantity: item.system.quantity,
  description: item.system.description
});

let nextEditId = 0;

export function ObjectSheet({ item, editable }: { item: ObjectItem; editable: boolean }) {
  const [edit, setEdit] = useState<{
    id: number;
    baseline: ObjectDraft;
    draft: ObjectDraft;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false); // garde synchrone contre les doubles clics
  const editing = editable && edit !== null;

  const setDraft = (draft: ObjectDraft) => setEdit((s) => (s ? { ...s, draft } : s));

  const save = async () => {
    if (!edit || inFlight.current) return;
    if (conflicts(edit.baseline, edit.draft, snapshot(item)).length) {
      ui.notifications?.warn(localize("NEXUS.Edit.Conflict"));
      return;
    }
    const update = objectUpdate(edit.baseline, edit.draft);
    if (!update) return setEdit(null);
    inFlight.current = true;
    setSaving(true);
    try {
      await item.update(update);
      setEdit(null);
    } catch (error) {
      ui.notifications?.error(error instanceof Error ? error.message : String(error));
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  };

  // Le choix d'image ne vaut que pour l'édition qui a ouvert le sélecteur.
  const pickImage = () => {
    const id = edit?.id;
    const FilePicker = foundry.applications.apps.FilePicker.implementation;
    void new FilePicker({
      type: "image",
      current: edit?.draft.img || undefined,
      callback: (path: string) =>
        setEdit((s) => (s && s.id === id ? { ...s, draft: { ...s.draft, img: path } } : s))
    }).render({ force: true });
  };

  return (
    <section className="nexus-sheet">
      <header className="nexus-sheet__header">
        <span className="nexus-mono">NEXUS SYSTEM</span>
        <span className="nexus-sheet__tools">
          <span className="nexus-mono">{localize("NEXUS.Object.Title")}</span>
          {editable && !editing && (
            <button
              type="button"
              className="nexus-icon-button"
              title={localize("NEXUS.Object.Edit")}
              aria-label={localize("NEXUS.Object.Edit")}
              onClick={() => {
                const baseline = snapshot(item);
                setEdit({ id: ++nextEditId, baseline, draft: baseline });
              }}
            >
              <i className="fa-solid fa-gear" inert />
            </button>
          )}
        </span>
      </header>

      {editing ? (
        // Pas de <form> : la fiche Foundry en est déjà un.
        <fieldset
          className="nexus-sheet__body nexus-object nexus-edit"
          disabled={saving}
          aria-busy={saving}
          onKeyDown={(event) => {
            if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
              event.preventDefault();
              void save();
            }
          }}
        >
          <button
            type="button"
            className="nexus-portrait nexus-portrait--button nexus-object__image"
            title={localize("NEXUS.Object.Image")}
            onClick={pickImage}
          >
            <img src={edit.draft.img} alt={localize("NEXUS.Object.Image")} />
          </button>
          <div className="nexus-sheet__identity">
            <label className="nexus-field">
              <span className="nexus-mono">{localize("NEXUS.Edit.Name")}</span>
              <input
                type="text"
                value={edit.draft.name}
                onChange={(e) => setDraft({ ...edit.draft, name: e.target.value })}
              />
            </label>
            <label className="nexus-field">
              <span className="nexus-mono">{localize("NEXUS.Object.Quantity")}</span>
              <input
                type="number"
                min={0}
                step={1}
                value={edit.draft.quantity}
                onChange={(e) => setDraft({ ...edit.draft, quantity: toQuantity(e.target.value) })}
              />
            </label>
          </div>
          <label className="nexus-field nexus-object__description">
            <span className="nexus-mono">{localize("NEXUS.Object.Description")}</span>
            <textarea
              rows={6}
              value={edit.draft.description}
              onChange={(e) => setDraft({ ...edit.draft, description: e.target.value })}
            />
          </label>
          <div className="nexus-actions nexus-object__description">
            <button type="button" onClick={() => setEdit(null)}>
              {localize("NEXUS.Edit.Cancel")}
            </button>
            <button
              type="button"
              className="nexus-primary"
              disabled={!edit.draft.name.trim()}
              onClick={() => void save()}
            >
              {localize("NEXUS.Edit.Save")}
            </button>
          </div>
        </fieldset>
      ) : (
        <div className="nexus-sheet__body nexus-object">
          <img
            className="nexus-portrait nexus-object__image"
            src={item.img ?? ""}
            alt={item.name}
          />
          <div className="nexus-sheet__identity">
            <h1 className="nexus-name">{item.name}</h1>
            <article className="nexus-card">
              <h2 className="nexus-mono">{localize("NEXUS.Object.Quantity")}</h2>
              <h3>{item.system.quantity}</h3>
            </article>
          </div>
          <article className="nexus-card nexus-object__description">
            <h2 className="nexus-mono">{localize("NEXUS.Object.Description")}</h2>
            <p className={item.system.description ? "nexus-object__text" : "nexus-muted"}>
              {item.system.description || localize("NEXUS.Object.NoDescription")}
            </p>
          </article>
        </div>
      )}
    </section>
  );
}
