import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { CharacterSheet as CharacterSheetView } from "../../ui/CharacterSheet";

export class CharacterSheet extends foundry.applications.sheets.ActorSheetV2 {
  static DEFAULT_OPTIONS = {
    classes: ["nexus", "sheet", "actor"],
    position: { width: 720, height: 480 }
  };

  #root: Root | null = null;

  override async _renderHTML(
    ...args: Parameters<foundry.applications.sheets.ActorSheetV2["_renderHTML"]>
  ) {
    return args[0];
  }

  // Racine React réutilisée à chaque rendu (y compris mises à jour distantes), démontée à la fermeture.
  override _replaceHTML(
    ...args: Parameters<foundry.applications.sheets.ActorSheetV2["_replaceHTML"]>
  ) {
    const content = args[1];
    this.#root ??= createRoot(content);
    this.#root.render(createElement(CharacterSheetView, { actor: this.document }));
  }

  override async close(...args: Parameters<foundry.applications.sheets.ActorSheetV2["close"]>) {
    this.#root?.unmount();
    this.#root = null;
    return super.close(...args);
  }
}
