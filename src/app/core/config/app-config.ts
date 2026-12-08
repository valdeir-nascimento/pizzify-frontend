export interface AppConfig {
    readonly apiBaseUrl: string;
    readonly environmentName: string;
    readonly requestTimeoutMs: number;
    readonly featureFlags: Readonly<Record<string, boolean>>;
}

export const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
