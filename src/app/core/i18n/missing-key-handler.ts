import { Injectable, isDevMode } from '@angular/core';
import { TranslocoMissingHandler } from '@jsverse/transloco';

/**
 * Fallback seguro para chave de tradução ausente: devolve a própria chave
 * (texto de contorno estável, nunca uma tela em branco). Em dev, avisa no console.
 */
@Injectable()
export class SafeMissingKeyHandler implements TranslocoMissingHandler {
    handle(key: string): string {
        if (isDevMode()) {
            console.warn(`[i18n] chave de tradução ausente: "${key}"`);
        }
        return key;
    }
}
