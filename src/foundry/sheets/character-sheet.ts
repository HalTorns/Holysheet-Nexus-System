import { createElement } from "react";
import { CharacterSheet as CharacterSheetView } from "../../ui/CharacterSheet";
import { openCatalog } from "../applications/catalog";
import { ReactHost } from "../react-host";

export class CharacterSheet extends foundry.applications.sheets.ActorSheetV2 {
  static DEFAULT_OPTIONS = {
    classes: ["nexus", "sheet", "actor"],
    position: { width: 860, height: 560 },
    window: { resizable: true }
  };

  #host = new ReactHost();

  override async _renderHTML(
    ...args: Parameters<foundry.applications.sheets.ActorSheetV2["_renderHTML"]>
  ) {
    return args[0];
  }

  // Appelé à chaque rendu, y compris après une mise à jour distante de l'Actor.
  override _replaceHTML(
    ...args: Parameters<foundry.applications.sheets.ActorSheetV2["_replaceHTML"]>
  ) {
    this.#host.render(
      args[1],
      createElement(CharacterSheetView, {
        actor: this.document,
        editable: this.isEditable,
        onOpenCatalog: openCatalog
      })
    );
  }

  // Dans la file sérialisée de Foundry (après l'animation de fermeture) : aucun rendu en attente
  // ne peut recréer une racine entre le démontage et le retrait de la fenêtre.
  override _onClose(...args: Parameters<foundry.applications.sheets.ActorSheetV2["_onClose"]>) {
    this.#host.unmount();
    return super._onClose(...args);
  }
}
