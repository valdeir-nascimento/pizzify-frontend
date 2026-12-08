import { Injectable, signal } from '@angular/core';
import { AppConfig } from './app-config';

@Injectable({ providedIn: 'root' })
export class ConfigStore {
    private readonly _config = signal<AppConfig | null>(null);

    readonly config = this._config.asReadonly();

    set(config: AppConfig): void {
        this._config.set(config);
    }

    get(): AppConfig {
        const current = this._config();
        if (current === null) {
            throw new Error('AppConfig ainda não foi carregado.');
        }
        return current;
    }
}
