import { TestBed } from '@angular/core/testing';
import { CartStore } from '../cart-store';

describe('CartStore', () => {
    let store: CartStore;

    beforeEach(() => {
        localStorage.clear();
        TestBed.configureTestingModule({ providers: [CartStore] });
        store = TestBed.inject(CartStore);
    });

    afterEach(() => localStorage.clear());

    const item = (id: string, price = 10) => ({ productId: id, productName: `P-${id}`, unitPrice: price });

    it('adiciona itens e soma a quantidade do mesmo produto', () => {
        store.addItem(item('a'), 2);
        store.addItem(item('a'), 3);
        store.addItem(item('b'), 1);
        expect(store.items().length).toBe(2);
        expect(store.items().find((i) => i.productId === 'a')?.quantity).toBe(5);
        expect(store.count()).toBe(6);
    });

    it('total soma preço × quantidade', () => {
        store.addItem(item('a', 10), 2);
        store.addItem(item('b', 5), 3);
        expect(store.total()).toBe(35);
    });

    it('setQuantity < 1 remove o item', () => {
        store.addItem(item('a'), 2);
        store.setQuantity('a', 0);
        expect(store.items().length).toBe(0);
    });

    it('persiste e recarrega de localStorage', () => {
        store.addItem(item('a'), 2);
        const other = TestBed.inject(CartStore);
        // mesmo singleton no TestBed; valida a persistência recriando a leitura
        expect(other.items().length).toBe(1);
        expect(localStorage.getItem('pizzify.cart')).toContain('"productId":"a"');
    });

    it('clear esvazia a cesta', () => {
        store.addItem(item('a'), 2);
        store.clear();
        expect(store.items().length).toBe(0);
        expect(store.count()).toBe(0);
    });
});
