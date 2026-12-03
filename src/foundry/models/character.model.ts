import { ATTRIBUTES, DEFAULT_ATTRIBUTES, validateAttributes } from "../../domain/attributes";
import { resolveCharacterProfile, type CharacterProfile } from "../../domain/character-profile";

export const PLACEHOLDER_PORTRAIT = "systems/nexus/assets/portrait-placeholder.svg";

function defineSchema() {
  const fields = foundry.data.fields;
  const attribute = (initial: number) =>
    new fields.NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 1,
      max: 5,
      initial
    });
  return {
    age: new fields.NumberField({
      required: true,
      nullable: false,
      integer: true,
      min: 0,
      initial: 25
    }),
    origin: new fields.StringField({ required: true, blank: true, initial: "" }),
    attributes: new fields.SchemaField({
      FOR: attribute(DEFAULT_ATTRIBUTES.FOR),
      DEX: attribute(DEFAULT_ATTRIBUTES.DEX),
      INT: attribute(DEFAULT_ATTRIBUTES.INT),
      CHA: attribute(DEFAULT_ATTRIBUTES.CHA),
      END: attribute(DEFAULT_ATTRIBUTES.END)
    })
  };
}

type CharacterSchema = ReturnType<typeof defineSchema>;

export class CharacterData extends foundry.abstract.TypeDataModel<
  ReturnType<typeof defineSchema>,
  Actor.Implementation
> {
  static defineSchema = defineSchema;

  // Unicité des rangs : Foundry appelle ceci sur la source complète (création et mise à jour).
  static override validateJoint(data: never): void {
    const attributes = (data as { attributes?: Record<string, unknown> }).attributes;
    validateAttributes(
      attributes && Object.fromEntries(ATTRIBUTES.map((key) => [key, attributes[key]]))
    );
  }

  /** Profil dérivé (archétype, spécialisation), jamais persisté. */
  get profile(): CharacterProfile {
    return resolveCharacterProfile(this.attributes);
  }

  protected override async _preCreate(
    ...args: Parameters<
      foundry.abstract.TypeDataModel<CharacterSchema, Actor.Implementation>["_preCreate"]
    >
  ) {
    // Portrait et jeton complétés séparément : une image fournie explicitement est conservée.
    // BaseActor._preCreate a déjà recopié le portrait (ou l'icône par défaut) dans le jeton.
    const DEFAULT = Actor.implementation.DEFAULT_ICON;
    if (!this.parent.img || this.parent.img === DEFAULT) {
      this.parent.updateSource({ img: PLACEHOLDER_PORTRAIT });
    }
    if (this.parent.prototypeToken.texture.src === DEFAULT) {
      this.parent.updateSource({ prototypeToken: { texture: { src: PLACEHOLDER_PORTRAIT } } });
    }
    return super._preCreate(...args);
  }
}
