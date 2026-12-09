import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export type ThemeMode = 'light';

/**
 * Tema do produto: SOMENTE claro (decisão do usuário). O serviço mantém a API
 * (`mode`/`set`/`toggle`) por compatibilidade, mas sempre aplica e reporta 'light'.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
    private readonly document = inject(DOCUMENT);
    private readonly _mode = signal<ThemeMode>('light');

    readonly mode = this._mode.asReadonly();

    constructor() {
        this.apply();
    }

    set(): void {
        this.apply();
    }

    toggle(): void {
        this.apply();
    }

    private apply(): void {
        this.document.documentElement.setAttribute('data-theme', 'light');
    }
}
