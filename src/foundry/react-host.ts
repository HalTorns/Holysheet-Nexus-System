import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

/** Une racine React par fenêtre : réutilisée à chaque rendu, démontée à la fermeture. */
export class ReactHost {
  #root: Root | null = null;

  render(container: HTMLElement, node: ReactNode) {
    this.#root ??= createRoot(container);
    this.#root.render(node);
  }

  unmount() {
    this.#root?.unmount();
    this.#root = null;
  }
}
