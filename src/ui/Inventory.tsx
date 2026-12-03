import { useEffect, useRef, useState } from "react";
import { localize } from "../i18n";
import { byInventoryOrder, stepQuantity } from "./inventory-order";

const CONFIRM_MS = 3000;
const CONFIRM_GUARD_MS = 400; // un double-clic ne vaut pas confirmation

type ObjectItem = Item.OfType<"object">;

/** Inventaire repliable sous la fiche : objets (Items « object ») possédés par l'Actor. */
export function Inventory({ actor, editable }: { actor: Actor.Implementation; editable: boolean }) {
  const [open, setOpen] = useState(() => !game.settings!.get("nexus", "inventoryCollapsed"));
  const [confirmId, setConfirmId] = useState<string | null>(null); // suppression en attente de confirmation
  const armedAt = useRef(0);
  const stepping = useRef(new Set<ObjectItem>()); // une mise à jour de quantité à la fois par objet

  useEffect(() => {
    if (!confirmId) return;
    const timer = window.setTimeout(() => setConfirmId(null), CONFIRM_MS);
    return () => window.clearTimeout(timer);
  }, [confirmId]);

  const items = byInventoryOrder(
    // Seul le type « object » existe ; filtre gardé pour de futurs types.
    actor.items.contents.filter((i) => i.type === "object") as unknown as ObjectItem[]
  );
  const fail = (error: unknown) =>
    ui.notifications?.error(error instanceof Error ? error.message : String(error));

  const toggle = () => {
    setOpen(!open);
    void game.settings!.set("nexus", "inventoryCollapsed", open);
  };
  const create = () =>
    Item.implementation
      .create(
        { name: localize("NEXUS.Inventory.NewObject"), type: "object" },
        { parent: actor, renderSheet: true }
      )
      .catch(fail);
  const step = (item: ObjectItem, delta: number) => {
    if (stepping.current.has(item)) return;
    stepping.current.add(item);
    item
      .update({ system: { quantity: stepQuantity(item.system.quantity, delta) } })
      .catch(fail)
      .finally(() => stepping.current.delete(item));
  };
  const remove = (item: ObjectItem) => {
    if (confirmId !== item.id) {
      armedAt.current = Date.now();
      return setConfirmId(item.id);
    }
    if (Date.now() - armedAt.current < CONFIRM_GUARD_MS) return;
    setConfirmId(null);
    item.delete().catch(fail);
  };

  return (
    <section className="nexus-inventory">
      <header className="nexus-inventory__header">
        <button
          type="button"
          className="nexus-inventory__toggle nexus-mono"
          aria-expanded={open}
          onClick={toggle}
        >
          <i className={`fa-solid fa-chevron-${open ? "down" : "right"}`} inert />{" "}
          {localize("NEXUS.Inventory.Title")} ({items.length})
        </button>
        {editable && open && (
          <button
            type="button"
            className="nexus-icon-button"
            title={localize("NEXUS.Inventory.Create")}
            aria-label={localize("NEXUS.Inventory.Create")}
            onClick={() => void create()}
          >
            <i className="fa-solid fa-plus" inert />
          </button>
        )}
      </header>
      {open &&
        (items.length ? (
          <ul className="nexus-inventory__list">
            {items.map((item) => (
              <li
                key={item.id}
                className="nexus-inventory__row"
                data-item-id={item.id}
                draggable={editable}
                // Rendu React asynchrone : le DragDrop natif ne voit pas ces lignes ; on pose les
                // données nous-mêmes, le dépôt (tri, copie vers un autre Actor) reste natif.
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", JSON.stringify(item.toDragData()))
                }
              >
                <img src={item.img ?? ""} alt="" draggable={false} />
                <button
                  type="button"
                  className="nexus-inventory__name"
                  title={localize("NEXUS.Inventory.Open")}
                  onClick={() => void item.sheet?.render(true)}
                >
                  {item.name}
                </button>
                {editable && (
                  <button
                    type="button"
                    className="nexus-icon-button"
                    aria-label={localize("NEXUS.Inventory.Less")}
                    disabled={item.system.quantity <= 0}
                    onClick={() => step(item, -1)}
                  >
                    <i className="fa-solid fa-minus" inert />
                  </button>
                )}
                <span className="nexus-inventory__qty" title={localize("NEXUS.Object.Quantity")}>
                  ×{item.system.quantity}
                </span>
                {editable && (
                  <>
                    <button
                      type="button"
                      className="nexus-icon-button"
                      aria-label={localize("NEXUS.Inventory.More")}
                      onClick={() => step(item, 1)}
                    >
                      <i className="fa-solid fa-plus" inert />
                    </button>
                    <button
                      type="button"
                      className={`nexus-icon-button${confirmId === item.id ? " nexus-danger" : ""}`}
                      title={localize(
                        confirmId === item.id ? "NEXUS.Inventory.Confirm" : "NEXUS.Inventory.Delete"
                      )}
                      aria-label={localize(
                        confirmId === item.id ? "NEXUS.Inventory.Confirm" : "NEXUS.Inventory.Delete"
                      )}
                      onClick={() => remove(item)}
                    >
                      <i
                        className={`fa-solid ${confirmId === item.id ? "fa-check" : "fa-trash"}`}
                        inert
                      />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="nexus-muted nexus-inventory__empty">
            {localize(editable ? "NEXUS.Inventory.EmptyHint" : "NEXUS.Inventory.Empty")}
          </p>
        ))}
    </section>
  );
}
