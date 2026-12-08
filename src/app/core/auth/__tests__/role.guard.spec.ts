import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { requireRoles } from '../role.guard';
import { Role } from '../role';
import { SessionStore } from '../session-store';

function runGuard(guard: CanActivateFn): boolean | UrlTree {
    return TestBed.runInInjectionContext(
        () =>
            guard({} as ActivatedRouteSnapshot, { url: '/admin' } as RouterStateSnapshot) as
                | boolean
                | UrlTree,
    );
}

describe('requireRoles (guard por papel)', () => {
    let session: SessionStore;
    let router: Router;

    beforeEach(() => {
        localStorage.clear();
        TestBed.configureTestingModule({ providers: [provideRouter([])] });
        session = TestBed.inject(SessionStore);
        router = TestBed.inject(Router);
    });

    it('sem sessão → redireciona ao acesso preservando o returnUrl', () => {
        const result = runGuard(requireRoles(Role.ADMINISTRADOR));

        expect(result).toBeInstanceOf(UrlTree);
        expect(router.serializeUrl(result as UrlTree)).toBe('/acesso?returnUrl=%2Fadmin');
    });

    it('autenticado sem o papel exigido → superfície não autorizado', () => {
        session.start('token', { subject: 'u1', roles: [Role.CLIENTE] });

        const result = runGuard(requireRoles(Role.ADMINISTRADOR, Role.GERENTE));

        expect(result).toBeInstanceOf(UrlTree);
        expect(router.serializeUrl(result as UrlTree)).toBe('/nao-autorizado');
    });

    it('autenticado com o papel exigido → libera', () => {
        session.start('token', { subject: 'u1', roles: [Role.ADMINISTRADOR] });

        const result = runGuard(requireRoles(Role.ADMINISTRADOR, Role.GERENTE));

        expect(result).toBe(true);
    });
});
