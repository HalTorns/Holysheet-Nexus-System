import type { ReactNode } from "react";
import { ReactHost } from "../react-host";

type App = foundry.applications.api.ApplicationV2;

/** Fenêtre ApplicationV2 dont le contenu est un arbre React (racine réutilisée, démontée à la fermeture). */
export abstract class ReactApplication extends foundry.applications.api.ApplicationV2 {
  #host = new ReactHost();

  protected abstract content(): ReactNode;

  override async _renderHTML(...args: Parameters<App["_renderHTML"]>) {
    return args[0];
  }

  override _replaceHTML(...args: Parameters<App["_replaceHTML"]>) {
    this.#host.render(args[1], this.content());
  }

  override _onClose(...args: Parameters<App["_onClose"]>) {
    this.#host.unmount();
    return super._onClose(...args);
  }
}
