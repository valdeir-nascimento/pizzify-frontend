import {
    EnvironmentProviders,
    inject,
    makeEnvironmentProviders,
    provideAppInitializer,
} from '@angular/core';
import { AppConfig, DEFAULT_REQUEST_TIMEOUT_MS } from './app-config';
import { ConfigStore } from './config-store';

async function loadConfig(): Promise<AppConfig> {
    const response = await fetch('assets/config.json', { cache: 'no-cache' });
    if (!response.ok) {
        throw new Error(`Falha ao carregar config.json (HTTP ${response.status}).`);
    }

    const raw = (await response.json()) as Partial<AppConfig>;
    if (!raw.apiBaseUrl) {
        throw new Error('config.json inválido: "apiBaseUrl" é obrigatório.');
    }

    return {
        apiBaseUrl: raw.apiBaseUrl,
        environmentName: raw.environmentName ?? 'unknown',
        requestTimeoutMs: raw.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS,
        featureFlags: raw.featureFlags ?? {},
    };
}

export function provideAppConfig(): EnvironmentProviders {
    return makeEnvironmentProviders([
        provideAppInitializer(async () => {
            const store = inject(ConfigStore);
            store.set(await loadConfig());
        }),
    ]);
}
