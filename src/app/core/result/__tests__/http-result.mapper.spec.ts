import { notificationFromError } from '../http-result.mapper';

describe('notificationFromError', () => {
    it('mapeia erros de validação do corpo preservando o campo', () => {
        const body = {
            errors: [
                { code: 'customer.email.invalid', message: 'E-mail inválido', field: 'email' },
                { code: 'customer.name.required', message: 'Nome obrigatório', field: 'name' },
            ],
        };

        const notification = notificationFromError(400, body);

        expect(notification.errors.length).toBe(2);
        expect(notification.byField('email').length).toBe(1);
    });

    it('401 vira auth.unauthenticated', () => {
        expect(notificationFromError(401, null).codes()).toContain('auth.unauthenticated');
    });

    it('403 vira auth.forbidden', () => {
        expect(notificationFromError(403, null).codes()).toContain('auth.forbidden');
    });

    it('5xx vira server.error', () => {
        expect(notificationFromError(503, null).codes()).toContain('server.error');
    });

    it('status 0 (offline) vira network.unavailable', () => {
        expect(notificationFromError(0, null).codes()).toContain('network.unavailable');
    });
});
