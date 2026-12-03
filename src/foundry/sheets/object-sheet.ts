import { createElement } from "react";
import { ObjectSheet as ObjectSheetView } from "../../ui/ObjectSheet";
import { ReactHost } from "../react-host";

export class ObjectSheet extends foundry.applications.sheets.ItemSheetV2 {
  static DEFAULT_OPTIONS = {
    classes: ["nexus", "sheet", "item"],
    position: { width: 560, height: 480 },
    window: { resizable: true }
  };

  #host = new ReactHost();

  override async _renderHTML(
    ...args: Parameters<foundry.applications.sheets.ItemSheetV2["_renderHTML"]>
  ) {
    return args[0];
  }

  override _replaceHTML(
    ...args: Parameters<foundry.applications.sheets.ItemSheetV2["_replaceHTML"]>
  ) {
    this.#host.render(
      args[1],
      createElement(ObjectSheetView, {
        item: this.document as Item.OfType<"object">, // fiche enregistrée pour le seul type « object »
        editable: this.isEditable
      })
    );
  }

  override _onClose(...args: Parameters<foundry.applications.sheets.ItemSheetV2["_onClose"]>) {
    this.#host.unmount();
    return super._onClose(...args);
  }
}
