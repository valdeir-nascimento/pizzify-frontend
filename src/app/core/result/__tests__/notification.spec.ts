import { Notification } from '../notification';
import { NotificationError } from '../notification-error';

describe('Notification', () => {
    it('nasce vazia e sem erros', () => {
        expect(Notification.create().hasErrors()).toBe(false);
        expect(Notification.empty().errors.length).toBe(0);
    });

    it('add é imutável e acumula', () => {
        const base = Notification.create();
        const next = base.add(NotificationError.of('a', 'A'));

        expect(base.hasErrors()).toBe(false);
        expect(next.hasErrors()).toBe(true);
        expect(next.errors.length).toBe(1);
    });

    it('append junta duas notifications', () => {
        const a = Notification.create().add(NotificationError.of('a', 'A'));
        const b = Notification.create().add(NotificationError.of('b', 'B', 'campo'));

        expect(a.append(b).errors.length).toBe(2);
    });

    it('byField filtra por campo e codes lista códigos', () => {
        const notification = Notification.create()
            .add(NotificationError.of('email.invalid', 'E-mail inválido', 'email'))
            .add(NotificationError.of('name.required', 'Nome obrigatório', 'name'))
            .add(NotificationError.of('email.taken', 'E-mail em uso', 'email'));

        expect(notification.byField('email').length).toBe(2);
        expect(notification.codes()).toContain('name.required');
    });
});
