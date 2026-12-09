import { Injectable, inject } from '@angular/core';
import { SessionStore } from '@core/auth/session-store';

@Injectable()
export class CustomerLinkStore {
    private static readonly STORAGE_KEY = 'pizzify.customer-link';

    private readonly session = inject(SessionStore);

    currentCustomerId(): string | null {
        const subject = this.subject();
        if (subject === null) {
            return null;
        }
        return this.read()[subject] ?? null;
    }

    link(customerId: string): void {
        const subject = this.subject();
        if (subject === null) {
            return;
        }
        const map = this.read();
        map[subject] = customerId;
        this.write(map);
    }

    clear(): void {
        const subject = this.subject();
        if (subject === null) {
            return;
        }
        const map = this.read();
        delete map[subject];
        this.write(map);
    }

    private subject(): string | null {
        return this.session.principal()?.subject ?? null;
    }

    private read(): Record<string, string> {
        const storage = this.storage();
        if (storage === null) {
            return {};
        }
        const raw = storage.getItem(CustomerLinkStore.STORAGE_KEY);
        if (!raw) {
            return {};
        }
        try {
            return JSON.parse(raw) as Record<string, string>;
        } catch {
            return {};
        }
    }

    private write(map: Record<string, string>): void {
        this.storage()?.setItem(CustomerLinkStore.STORAGE_KEY, JSON.stringify(map));
    }

    private storage(): Storage | null {
        return typeof localStorage === 'undefined' ? null : localStorage;
    }
}
