import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { AccountRole } from '../../../domain/account-role';
import { SessionView } from '../../common/views';
import { AuthGateway } from '../../ports/auth.gateway';
import { LoginCommand } from '../login.command';
import { LoginUseCase } from '../login.use-case';

class FakeAuthGateway extends AuthGateway {
    result: Result<SessionView> = Result.success<SessionView>({
        accessToken: 'tok',
        expiresAt: new Date(),
        roles: [AccountRole.CLIENTE],
        subject: 'cliente@exemplo.com',
    });
    loginCalled = false;

    async login(): Promise<Result<SessionView>> {
        this.loginCalled = true;
        return this.result;
    }
    async register(): Promise<Result<SessionView>> {
        return this.result;
    }
}

describe('LoginUseCase', () => {
    let useCase: LoginUseCase;
    let gateway: FakeAuthGateway;

    beforeEach(() => {
        gateway = new FakeAuthGateway();
        TestBed.configureTestingModule({
            providers: [LoginUseCase, { provide: AuthGateway, useValue: gateway }],
        });
        useCase = TestBed.inject(LoginUseCase);
    });

    it('autentica e devolve a SessionView quando válido', async () => {
        const result = await useCase.execute(LoginCommand.of('cliente@exemplo.com', '12345678'));

        expect(result.isSuccess()).toBe(true);
        expect(result.value().roles).toContain(AccountRole.CLIENTE);
        expect(gateway.loginCalled).toBe(true);
    });

    it('falha por validação local sem tocar na porta (e-mail inválido)', async () => {
        const result = await useCase.execute(LoginCommand.of('invalido', '12345678'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().byField('email').length).toBe(1);
        expect(gateway.loginCalled).toBe(false);
    });

    it('colapsa falha de autenticação do backend numa mensagem genérica (não enumeração)', async () => {
        gateway.result = Result.failure<SessionView>(
            Notification.create().add(
                NotificationError.of('auth.credentials.invalid', 'qualquer mensagem do backend'),
            ),
        );

        const result = await useCase.execute(LoginCommand.of('cliente@exemplo.com', '12345678'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().codes()).toEqual(['auth.credentials.invalid']);
        expect(result.notification().errors[0].message).toContain('Credencial inválida');
    });
});
