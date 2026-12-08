import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'warning' | 'danger' | 'info';

export interface Toast {
    readonly id: number;
    readonly kind: ToastKind;
    readonly title: string;
    readonly message?: string;
}

const DEFAULT_TIMEOUT_MS = 5000;

@Injectable({ providedIn: 'root' })
export class ToastService {
    private seq = 0;
    private readonly _toasts = signal<readonly Toast[]>([]);

    readonly toasts = this._toasts.asReadonly();

    toast(
        kind: ToastKind,
        title: string,
        message?: string,
        timeoutMs = DEFAULT_TIMEOUT_MS,
    ): number {
        const id = ++this.seq;
        this._toasts.update((list) => [...list, { id, kind, title, message }]);
        if (timeoutMs > 0 && typeof setTimeout === 'function') {
            setTimeout(() => this.dismiss(id), timeoutMs);
        }
        return id;
    }

    success(title: string, message?: string): number {
        return this.toast('success', title, message);
    }

    danger(title: string, message?: string): number {
        return this.toast('danger', title, message);
    }

    dismiss(id: number): void {
        this._toasts.update((list) => list.filter((t) => t.id !== id));
    }

    clear(): void {
        this._toasts.set([]);
    }
}
