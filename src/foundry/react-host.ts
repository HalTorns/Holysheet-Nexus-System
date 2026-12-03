import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

/** Une racine React par fenêtre : réutilisée à chaque rendu, démontée à la fermeture. */
export class ReactHost {
  #root: Root | null = null;

  render(container: HTMLElement, node: ReactNode) {
    if (!this.#root) {
      // Zone défilante atteignable au clavier ; data-keyboard-focus empêche Foundry
      // d'intercepter Page Suivante / flèches (sinon détournées vers le canevas).
      container.tabIndex = 0;
      container.dataset.keyboardFocus = "";
      this.#root = createRoot(container);
    }
    this.#root.render(node);
  }

  unmount() {
    this.#root?.unmount();
    this.#root = null;
  }
}
