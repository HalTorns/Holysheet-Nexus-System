function defineSchema() {
  const fields = foundry.data.fields;
  return {
    quantity: new fields.NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 0,
      initial: 1
    }),
    // Texte simple (retours à la ligne conservés), affiché échappé par React.
    description: new fields.StringField({ required: true, blank: true, initial: "" })
  };
}

/** Objet : image et nom natifs de l'Item, quantité, description. */
export class ObjectData extends foundry.abstract.TypeDataModel<
  ReturnType<typeof defineSchema>,
  Item.Implementation
> {
  static defineSchema = defineSchema;
}
