import { Injectable, computed, signal } from '@angular/core';
import { Principal } from './principal';
import { Role } from './role';

interface PersistedSession {
    readonly token: string;
    readonly principal: Principal;
}

@Injectable({ providedIn: 'root' })
export class SessionStore {
    private static readonly STORAGE_KEY = 'pizzify.session';

    private readonly _token = signal<string | null>(null);
    private readonly _principal = signal<Principal | null>(null);

    readonly token = this._token.asReadonly();
    readonly principal = this._principal.asReadonly();
    readonly isAuthenticated = computed(() => this._token() !== null);

    constructor() {
        this.restore();
    }

    start(token: string, principal: Principal): void {
        this._token.set(token);
        this._principal.set(principal);
        this.persist({ token, principal });
    }

    clear(): void {
        this._token.set(null);
        this._principal.set(null);
        this.readStorage()?.removeItem(SessionStore.STORAGE_KEY);
    }

    hasRole(role: Role): boolean {
        return this._principal()?.roles.includes(role) ?? false;
    }

    hasAnyRole(roles: readonly Role[]): boolean {
        const principal = this._principal();
        if (principal === null) {
            return false;
        }
        return roles.some((role) => principal.roles.includes(role));
    }

    private persist(session: PersistedSession): void {
        this.readStorage()?.setItem(SessionStore.STORAGE_KEY, JSON.stringify(session));
    }

    private restore(): void {
        const raw = this.readStorage()?.getItem(SessionStore.STORAGE_KEY);
        if (!raw) {
            return;
        }
        try {
            const parsed = JSON.parse(raw) as PersistedSession;
            this._token.set(parsed.token);
            this._principal.set(parsed.principal);
        } catch {
            this.clear();
        }
    }

    private readStorage(): Storage | null {
        return typeof localStorage === 'undefined' ? null : localStorage;
    }
}
