import { useRef, useState, type KeyboardEvent } from "react";
import {
  moveAttribute,
  rankAttributes,
  type Attribute,
  type Attributes
} from "../domain/attributes";
import { localize, attributeName, masteryLabel } from "../i18n";

/** Classement des cinq attributs : ↑/↓ (boutons ou Alt+flèches) échangent avec le voisin. */
export function AttributeEditor({
  values,
  onChange
}: {
  values: Attributes;
  onChange: (values: Attributes) => void;
}) {
  const rows = useRef(new Map<Attribute, HTMLLIElement>());
  const [announcement, setAnnouncement] = useState("");
  const ranking = rankAttributes(values);

  const move = (key: Attribute, direction: "up" | "down") => {
    const next = moveAttribute(values, key, direction);
    onChange(next);
    setAnnouncement(`${attributeName(key)} : ${next[key]} — ${masteryLabel(next[key])}`);
    requestAnimationFrame(() => rows.current.get(key)?.focus());
  };

  const onKeyDown = (event: KeyboardEvent, key: Attribute, index: number) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const direction = event.key === "ArrowUp" ? "up" : "down";
    if (event.altKey) return move(key, direction);
    const next = ranking[direction === "up" ? index - 1 : index + 1];
    if (next) rows.current.get(next)?.focus();
  };

  return (
    <>
      <p className="nexus-sr-only" aria-live="polite">
        {announcement}
      </p>
      <ol className="nexus-ranking" aria-label={localize("NEXUS.Edit.RankingHint")}>
        {ranking.map((key, index) => (
          <li
            key={key}
            ref={(el) => {
              if (el) rows.current.set(key, el);
              else rows.current.delete(key);
            }}
            tabIndex={0}
            className="nexus-ranking__row"
            aria-label={`${attributeName(key)}, ${masteryLabel(values[key])} (${values[key]})`}
            onKeyDown={(event) => onKeyDown(event, key, index)}
          >
            <span className="nexus-mono nexus-ranking__rank">{values[key]}</span>
            <span className="nexus-ranking__name">{attributeName(key)}</span>
            <span className="nexus-muted">{masteryLabel(values[key])}</span>
            <button
              type="button"
              disabled={index === 0}
              aria-label={`${localize("NEXUS.Edit.MoveUp")} ${attributeName(key)}`}
              onClick={() => move(key, "up")}
            >
              <i className="fa-solid fa-chevron-up" inert />
            </button>
            <button
              type="button"
              disabled={index === ranking.length - 1}
              aria-label={`${localize("NEXUS.Edit.MoveDown")} ${attributeName(key)}`}
              onClick={() => move(key, "down")}
            >
              <i className="fa-solid fa-chevron-down" inert />
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
