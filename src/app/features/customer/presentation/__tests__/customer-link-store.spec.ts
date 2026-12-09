import { TestBed } from '@angular/core/testing';
import { Role } from '@core/auth/role';
import { SessionStore } from '@core/auth/session-store';
import { CustomerLinkStore } from '../customer-link-store';

describe('CustomerLinkStore', () => {
    let store: CustomerLinkStore;
    let session: SessionStore;

    beforeEach(() => {
        localStorage.clear();
        TestBed.configureTestingModule({ providers: [CustomerLinkStore] });
        session = TestBed.inject(SessionStore);
        store = TestBed.inject(CustomerLinkStore);
    });

    afterEach(() => localStorage.clear());

    it('sem sessão não resolve vínculo', () => {
        expect(store.currentCustomerId()).toBeNull();
        store.link('cus-1');
        expect(store.currentCustomerId()).toBeNull();
    });

    it('associa e limpa o vínculo por subject da sessão', () => {
        session.start('t', { subject: 'cliente@x.com', roles: [Role.CLIENTE], displayName: 'cliente' });

        expect(store.currentCustomerId()).toBeNull();
        store.link('cus-9');
        expect(store.currentCustomerId()).toBe('cus-9');

        store.clear();
        expect(store.currentCustomerId()).toBeNull();
    });

    it('mantém vínculos distintos por subject', () => {
        session.start('t', { subject: 'a@x.com', roles: [Role.CLIENTE], displayName: 'a' });
        store.link('cus-a');
        session.start('t', { subject: 'b@x.com', roles: [Role.CLIENTE], displayName: 'b' });
        store.link('cus-b');

        expect(store.currentCustomerId()).toBe('cus-b');
        session.start('t', { subject: 'a@x.com', roles: [Role.CLIENTE], displayName: 'a' });
        expect(store.currentCustomerId()).toBe('cus-a');
    });
});
