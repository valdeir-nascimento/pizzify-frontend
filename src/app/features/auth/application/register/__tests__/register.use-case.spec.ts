import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { AccountRole } from '../../../domain/account-role';
import { SessionView } from '../../common/views';
import { AuthGateway } from '../../ports/auth.gateway';
import { RegisterCommand } from '../register.command';
import { RegisterUseCase } from '../register.use-case';

class FakeAuthGateway extends AuthGateway {
    result: Result<SessionView> = Result.success<SessionView>({
        accessToken: 'tok',
        expiresAt: new Date(),
        roles: [AccountRole.CLIENTE],
        subject: 'novo@exemplo.com',
    });
    registerCalled = false;

    async login(): Promise<Result<SessionView>> {
        return this.result;
    }
    async register(): Promise<Result<SessionView>> {
        this.registerCalled = true;
        return this.result;
    }
}

describe('RegisterUseCase', () => {
    let useCase: RegisterUseCase;
    let gateway: FakeAuthGateway;

    beforeEach(() => {
        gateway = new FakeAuthGateway();
        TestBed.configureTestingModule({
            providers: [RegisterUseCase, { provide: AuthGateway, useValue: gateway }],
        });
        useCase = TestBed.inject(RegisterUseCase);
    });

    it('registra o cliente e devolve a SessionView (autologin) quando válido', async () => {
        const result = await useCase.execute(RegisterCommand.of('novo@exemplo.com', '12345678'));

        expect(result.isSuccess()).toBe(true);
        expect(result.value().roles).toContain(AccountRole.CLIENTE);
        expect(gateway.registerCalled).toBe(true);
    });

    it('falha por validação local sem tocar na porta (senha curta)', async () => {
        const result = await useCase.execute(RegisterCommand.of('novo@exemplo.com', '123'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().byField('password').length).toBe(1);
        expect(gateway.registerCalled).toBe(false);
    });

    it('propaga o erro de duplicidade do backend por campo (não colapsa)', async () => {
        gateway.result = Result.failure<SessionView>(
            Notification.create().add(
                NotificationError.of('auth.email.duplicate', 'E-mail já em uso.', 'email'),
            ),
        );

        const result = await useCase.execute(RegisterCommand.of('novo@exemplo.com', '12345678'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().codes()).toEqual(['auth.email.duplicate']);
        expect(result.notification().byField('email').length).toBe(1);
    });
});
