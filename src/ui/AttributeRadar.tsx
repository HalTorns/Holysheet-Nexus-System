import { ATTRIBUTES, type Attributes } from "../domain/attributes";
import { attributeName, masteryLabel } from "../i18n";

const SIZE = 240;
const CENTER = SIZE / 2;
const RADIUS = 80;

/** Sommet de l'axe `index` (sens horaire depuis le haut) à la maîtrise `mastery`. */
export function radarPoint(index: number, mastery: number): [number, number] {
  const angle = ((-90 + index * 72) * Math.PI) / 180;
  const r = (RADIUS * mastery) / 5;
  return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)];
}

const polygon = (masteries: readonly number[]) =>
  masteries.map((m, i) => radarPoint(i, m).join(",")).join(" ");

export function AttributeRadar({ values, title }: { values: Attributes; title: string }) {
  const describe = (key: (typeof ATTRIBUTES)[number]) =>
    `${attributeName(key)} : ${values[key]} — ${masteryLabel(values[key])}`;
  return (
    <figure className="nexus-radar">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={title}>
        {[1, 2, 3, 4, 5].map((level) => (
          <polygon
            key={level}
            className="nexus-radar__grid"
            points={polygon(Array(5).fill(level))}
          />
        ))}
        {ATTRIBUTES.map((key, i) => {
          const [x, y] = radarPoint(i, 5);
          return (
            <line key={key} className="nexus-radar__axis" x1={CENTER} y1={CENTER} x2={x} y2={y} />
          );
        })}
        <polygon
          className="nexus-radar__shape"
          points={polygon(ATTRIBUTES.map((key) => values[key]))}
        />
        {ATTRIBUTES.map((key, i) => {
          const [x, y] = radarPoint(i, values[key]);
          return (
            <circle key={key} className="nexus-radar__dot" cx={x} cy={y} r={4}>
              <title>{describe(key)}</title>
            </circle>
          );
        })}
        {ATTRIBUTES.map((key, i) => {
          const [x, y] = radarPoint(i, 6.3);
          return (
            <text key={key} className="nexus-radar__label" x={x} y={y}>
              <title>{describe(key)}</title>
              {key}
            </text>
          );
        })}
      </svg>
      <ul className="nexus-sr-only">
        {ATTRIBUTES.map((key) => (
          <li key={key}>{describe(key)}</li>
        ))}
      </ul>
    </figure>
  );
}
