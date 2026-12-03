/** Ordre d'affichage : ordre manuel de Foundry (glisser-déposer), puis nom. */
export const byInventoryOrder = <T extends { sort: number; name: string }>(items: T[]) =>
  [...items].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, "fr"));

/** Quantité après un clic +/− : jamais négative. */
export const stepQuantity = (quantity: number, delta: number) => Math.max(0, quantity + delta);
