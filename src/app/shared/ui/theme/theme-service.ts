import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'pizzify.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
    private readonly document = inject(DOCUMENT);
    private readonly _mode = signal<ThemeMode>(this.readInitial());

    readonly mode = this._mode.asReadonly();

    constructor() {
        this.apply(this._mode());
    }

    set(mode: ThemeMode): void {
        this._mode.set(mode);
        this.apply(mode);
        this.persist(mode);
    }

    toggle(): void {
        this.set(this._mode() === 'light' ? 'dark' : 'light');
    }

    private apply(mode: ThemeMode): void {
        this.document.documentElement.setAttribute('data-theme', mode);
    }

    private persist(mode: ThemeMode): void {
        this.storage?.setItem(STORAGE_KEY, mode);
    }

    private readInitial(): ThemeMode {
        const stored = this.storage?.getItem(STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') {
            return stored;
        }
        const prefersDark =
            typeof this.document.defaultView?.matchMedia === 'function' &&
            this.document.defaultView.matchMedia('(prefers-color-scheme: dark)').matches;
        return prefersDark ? 'dark' : 'light';
    }

    private get storage(): Storage | null {
        try {
            return this.document.defaultView?.localStorage ?? null;
        } catch {
            return null;
        }
    }
}
