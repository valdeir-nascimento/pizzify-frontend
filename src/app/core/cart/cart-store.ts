import { Injectable, computed, signal } from '@angular/core';
import { CartItem } from './cart-item';

/**
 * Cesta de compras do cliente. Estado de aplicação transversal (como a sessão),
 * persistido em localStorage para sobreviver a recarregamentos. Genérico: não
 * conhece pedido/entrega/status — só itens selecionados. A vitrine do cardápio
 * (feature product) adiciona itens; o checkout (feature order) consome e limpa.
 */
@Injectable({ providedIn: 'root' })
export class CartStore {
    private static readonly STORAGE_KEY = 'pizzify.cart';

    private readonly _items = signal<readonly CartItem[]>(this.restore());

    readonly items = this._items.asReadonly();
    readonly count = computed(() => this._items().reduce((sum, item) => sum + item.quantity, 0));
    readonly total = computed(() =>
        this._items().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    );

    /** Adiciona `qty` unidades; soma à quantidade se o produto já estiver na cesta. */
    addItem(item: Omit<CartItem, 'quantity'>, qty = 1): void {
        const quantity = Math.max(1, Math.trunc(qty));
        const items = [...this._items()];
        const index = items.findIndex((existing) => existing.productId === item.productId);
        if (index >= 0) {
            items[index] = { ...items[index], quantity: items[index].quantity + quantity };
        } else {
            items.push({ ...item, quantity });
        }
        this.commit(items);
    }

    /** Define a quantidade de um item; `qty < 1` remove o item. */
    setQuantity(productId: string, qty: number): void {
        const quantity = Math.trunc(qty);
        if (quantity < 1) {
            this.removeItem(productId);
            return;
        }
        this.commit(
            this._items().map((item) => (item.productId === productId ? { ...item, quantity } : item)),
        );
    }

    removeItem(productId: string): void {
        this.commit(this._items().filter((item) => item.productId !== productId));
    }

    clear(): void {
        this.commit([]);
    }

    private commit(items: readonly CartItem[]): void {
        this._items.set(items);
        this.persist(items);
    }

    private persist(items: readonly CartItem[]): void {
        this.storage()?.setItem(CartStore.STORAGE_KEY, JSON.stringify(items));
    }

    private restore(): readonly CartItem[] {
        const raw = this.storage()?.getItem(CartStore.STORAGE_KEY);
        if (!raw) {
            return [];
        }
        try {
            const parsed = JSON.parse(raw) as CartItem[];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    private storage(): Storage | null {
        return typeof localStorage === 'undefined' ? null : localStorage;
    }
}
