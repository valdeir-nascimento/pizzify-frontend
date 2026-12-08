import { Notification } from '../notification';
import { NotificationError } from '../notification-error';
import { Result } from '../result';

describe('Result', () => {
    it('sucesso expõe o valor e nega falha', () => {
        const result = Result.success(42);

        expect(result.isSuccess()).toBe(true);
        expect(result.isFailure()).toBe(false);
        expect(result.value()).toBe(42);
    });

    it('successVoid é sucesso sem valor', () => {
        const result = Result.successVoid();

        expect(result.isSuccess()).toBe(true);
        expect(result.value()).toBeUndefined();
    });

    it('falha expõe a notification e nega sucesso', () => {
        const notification = Notification.create().add(
            NotificationError.of('x.invalid', 'inválido', 'campo'),
        );

        const result = Result.failure<number>(notification);

        expect(result.isFailure()).toBe(true);
        expect(result.notification().hasErrors()).toBe(true);
    });

    it('failure exige ao menos um erro', () => {
        expect(() => Result.failure(Notification.empty())).toThrow();
    });

    it('acessar valor em falha é erro de programação', () => {
        const result = Result.failure<number>(
            Notification.create().add(NotificationError.of('e', 'm')),
        );

        expect(() => result.value()).toThrow();
    });

    it('acessar notification em sucesso é erro de programação', () => {
        expect(() => Result.success(1).notification()).toThrow();
    });

    it('map transforma o valor no sucesso e preserva a falha', () => {
        expect(
            Result.success(2)
                .map((v) => v * 10)
                .value(),
        ).toBe(20);

        const failure = Result.failure<number>(
            Notification.create().add(NotificationError.of('e', 'm')),
        );
        expect(failure.map((v) => v * 10).isFailure()).toBe(true);
    });

    it('fold escolhe o ramo correto', () => {
        const ok = Result.success('a').fold(
            (v) => `ok:${v}`,
            () => 'fail',
        );
        const bad = Result.failure<string>(
            Notification.create().add(NotificationError.of('e', 'm')),
        ).fold(
            (v) => `ok:${v}`,
            (n) => `fail:${n.errors.length}`,
        );

        expect(ok).toBe('ok:a');
        expect(bad).toBe('fail:1');
    });
});
