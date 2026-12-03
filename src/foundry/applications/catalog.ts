import { createElement } from "react";
import { ArchetypeCatalog } from "../../ui/ArchetypeCatalog";
import { localize } from "../../i18n";
import { ReactHost } from "../react-host";

export class CatalogApplication extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: "nexus-catalog",
    classes: ["nexus", "nexus-catalog-window"],
    position: { width: 720, height: 640 },
    window: { title: "NEXUS.Catalog.Title", resizable: true }
  };

  #host = new ReactHost();

  override async _renderHTML(
    ...args: Parameters<foundry.applications.api.ApplicationV2["_renderHTML"]>
  ) {
    return args[0];
  }

  override _replaceHTML(
    ...args: Parameters<foundry.applications.api.ApplicationV2["_replaceHTML"]>
  ) {
    this.#host.render(args[1], createElement(ArchetypeCatalog));
  }

  override _onClose(...args: Parameters<foundry.applications.api.ApplicationV2["_onClose"]>) {
    this.#host.unmount();
    return super._onClose(...args);
  }
}

let catalog: CatalogApplication | null = null;

/** Une seule fenêtre de catalogue, ramenée au premier plan si déjà ouverte. */
export function openCatalog() {
  catalog ??= new CatalogApplication();
  if (catalog.rendered) catalog.bringToFront();
  else void catalog.render({ force: true });
}

/** Bouton « Catalogue NEXUS » en pied de l'onglet Acteurs. */
export function addCatalogButton(element: HTMLElement) {
  if (element.querySelector(".nexus-catalog-button")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "nexus-catalog-button";
  button.innerHTML = `<i class="fa-solid fa-book-open" inert></i> ${localize("NEXUS.Catalog.Open")}`;
  button.addEventListener("click", openCatalog);
  (element.querySelector(".directory-footer") ?? element).append(button);
}
