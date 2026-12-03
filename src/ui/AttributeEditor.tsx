import { useRef, useState, type KeyboardEvent } from "react";
import {
  ATTRIBUTE_INFO,
  MASTERY_LABELS,
  moveAttribute,
  rankAttributes,
  type Attribute,
  type Attributes
} from "../domain/attributes";
import { localize } from "../i18n";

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
    setAnnouncement(`${ATTRIBUTE_INFO[key].name} : ${next[key]} — ${MASTERY_LABELS[next[key]]}`);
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
            aria-label={`${ATTRIBUTE_INFO[key].name}, ${MASTERY_LABELS[values[key]]} (${values[key]})`}
            onKeyDown={(event) => onKeyDown(event, key, index)}
          >
            <span className="nexus-mono nexus-ranking__rank">{values[key]}</span>
            <span className="nexus-ranking__name">{ATTRIBUTE_INFO[key].name}</span>
            <span className="nexus-muted">{MASTERY_LABELS[values[key]]}</span>
            <button
              type="button"
              disabled={index === 0}
              aria-label={`${localize("NEXUS.Edit.MoveUp")} ${ATTRIBUTE_INFO[key].name}`}
              onClick={() => move(key, "up")}
            >
              <i className="fa-solid fa-chevron-up" inert />
            </button>
            <button
              type="button"
              disabled={index === ranking.length - 1}
              aria-label={`${localize("NEXUS.Edit.MoveDown")} ${ATTRIBUTE_INFO[key].name}`}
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
