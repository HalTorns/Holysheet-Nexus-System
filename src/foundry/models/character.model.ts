// Étape 1 : âge et origine seulement ; les attributs arrivent à l'étape 2.
function defineSchema() {
  const fields = foundry.data.fields;
  return {
    age: new fields.NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 0,
      initial: 25
    }),
    origin: new fields.StringField({ required: true, blank: true, initial: "" })
  };
}

export class CharacterData extends foundry.abstract.TypeDataModel<
  ReturnType<typeof defineSchema>,
  Actor.Implementation
> {
  static defineSchema = defineSchema;
}
