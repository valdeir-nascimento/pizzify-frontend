import { EnvironmentProviders, isDevMode, makeEnvironmentProviders } from '@angular/core';
import { provideTransloco, provideTranslocoMissingHandler } from '@jsverse/transloco';
import { HttpTranslocoLoader } from './transloco-loader';
import { SafeMissingKeyHandler } from './missing-key-handler';

/** Idiomas disponíveis (pt-BR agora; preparado para novos idiomas). */
export const AVAILABLE_LANGS = ['pt-BR'] as const;
export const DEFAULT_LANG = 'pt-BR';

/** Configura o i18n (Transloco) em runtime, com fallback seguro de chave ausente. */
export function provideAppI18n(): EnvironmentProviders {
    return makeEnvironmentProviders([
        provideTransloco({
            config: {
                availableLangs: [...AVAILABLE_LANGS],
                defaultLang: DEFAULT_LANG,
                fallbackLang: DEFAULT_LANG,
                reRenderOnLangChange: true,
                prodMode: !isDevMode(),
            },
            loader: HttpTranslocoLoader,
        }),
        provideTranslocoMissingHandler(SafeMissingKeyHandler),
    ]);
}
