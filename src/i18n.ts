// game.i18n existe dès le hook i18nInit ; les fiches ne s'affichent qu'après, d'où le `!`.
export const localize = (key: string) => game.i18n!.localize(key);
