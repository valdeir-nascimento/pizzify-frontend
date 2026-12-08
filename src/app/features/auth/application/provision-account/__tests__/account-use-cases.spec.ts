import { TestBed } from '@angular/core/testing';
import { Result } from '@core/result';
import { AccountRole } from '../../../domain/account-role';
import { AccountStatus } from '../../../domain/account-status';
import { AccountPageView, AccountView } from '../../common/views';
import { AccountsGateway } from '../../ports/accounts.gateway';
import { ProvisionAccountCommand } from '../provision-account.command';
import { ProvisionAccountUseCase } from '../provision-account.use-case';
import { ListAccountsQuery } from '../../list-accounts/list-accounts.query';
import { ListAccountsUseCase } from '../../list-accounts/list-accounts.use-case';
import { GetAccountQuery } from '../../get-account/get-account.query';
import { GetAccountUseCase } from '../../get-account/get-account.use-case';
import { DeactivateAccountCommand } from '../../deactivate-account/deactivate-account.command';
import { DeactivateAccountUseCase } from '../../deactivate-account/deactivate-account.use-case';
import { ReactivateAccountCommand } from '../../reactivate-account/reactivate-account.command';
import { ReactivateAccountUseCase } from '../../reactivate-account/reactivate-account.use-case';

const AN_ACCOUNT: AccountView = {
    id: 'acc-1',
    loginIdentifier: 'gerente@pizzify.com',
    roles: [AccountRole.GERENTE],
    status: AccountStatus.ATIVA,
    createdAt: new Date('2026-12-08T12:00:00Z'),
    updatedAt: new Date('2026-12-08T12:00:00Z'),
};

const A_PAGE: AccountPageView = {
    content: [AN_ACCOUNT],
    page: 0,
    size: 20,
    totalElements: 1,
    totalPages: 1,
};

class FakeAccountsGateway extends AccountsGateway {
    lastList: ListAccountsQuery | null = null;
    lastGet: GetAccountQuery | null = null;
    lastDeactivate: DeactivateAccountCommand | null = null;
    lastReactivate: ReactivateAccountCommand | null = null;
    provisionCalled = false;

    async provision(): Promise<Result<AccountView>> {
        this.provisionCalled = true;
        return Result.success(AN_ACCOUNT);
    }
    async list(query: ListAccountsQuery): Promise<Result<AccountPageView>> {
        this.lastList = query;
        return Result.success(A_PAGE);
    }
    async get(query: GetAccountQuery): Promise<Result<AccountView>> {
        this.lastGet = query;
        return Result.success(AN_ACCOUNT);
    }
    async deactivate(command: DeactivateAccountCommand): Promise<Result<AccountView>> {
        this.lastDeactivate = command;
        return Result.success({ ...AN_ACCOUNT, status: AccountStatus.INATIVA });
    }
    async reactivate(command: ReactivateAccountCommand): Promise<Result<AccountView>> {
        this.lastReactivate = command;
        return Result.success(AN_ACCOUNT);
    }
}

describe('Casos de uso de gestão de contas', () => {
    let gateway: FakeAccountsGateway;

    beforeEach(() => {
        gateway = new FakeAccountsGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: AccountsGateway, useValue: gateway },
                ProvisionAccountUseCase,
                ListAccountsUseCase,
                GetAccountUseCase,
                DeactivateAccountUseCase,
                ReactivateAccountUseCase,
            ],
        });
    });

    describe('ProvisionAccountUseCase', () => {
        it('exige ao menos um papel ANTES de tocar na porta', async () => {
            const useCase = TestBed.inject(ProvisionAccountUseCase);

            const result = await useCase.execute(
                ProvisionAccountCommand.of('equipe@pizzify.com', '12345678', []),
            );

            expect(result.isFailure()).toBe(true);
            expect(result.notification().byField('roles').length).toBe(1);
            expect(gateway.provisionCalled).toBe(false);
        });

        it('acumula validação local de credenciais e de papel', async () => {
            const useCase = TestBed.inject(ProvisionAccountUseCase);

            const result = await useCase.execute(ProvisionAccountCommand.of('invalido', '123', []));

            expect(result.isFailure()).toBe(true);
            expect(result.notification().byField('email').length).toBe(1);
            expect(result.notification().byField('password').length).toBe(1);
            expect(result.notification().byField('roles').length).toBe(1);
            expect(gateway.provisionCalled).toBe(false);
        });

        it('provisiona quando as credenciais são válidas e há ≥ 1 papel', async () => {
            const useCase = TestBed.inject(ProvisionAccountUseCase);

            const result = await useCase.execute(
                ProvisionAccountCommand.of('equipe@pizzify.com', '12345678', [AccountRole.COZINHA]),
            );

            expect(result.isSuccess()).toBe(true);
            expect(gateway.provisionCalled).toBe(true);
        });
    });

    it('ListAccountsUseCase delega a consulta (com filtros) à porta', async () => {
        const useCase = TestBed.inject(ListAccountsUseCase);
        const query = ListAccountsQuery.of({ role: AccountRole.GERENTE, status: AccountStatus.ATIVA });

        const result = await useCase.execute(query);

        expect(result.isSuccess()).toBe(true);
        expect(result.value().totalElements).toBe(1);
        expect(gateway.lastList).toBe(query);
    });

    it('GetAccountUseCase delega a consulta por id à porta', async () => {
        const useCase = TestBed.inject(GetAccountUseCase);

        const result = await useCase.execute(GetAccountQuery.of('acc-1'));

        expect(result.isSuccess()).toBe(true);
        expect(gateway.lastGet?.id).toBe('acc-1');
    });

    it('DeactivateAccountUseCase desativa pela porta', async () => {
        const useCase = TestBed.inject(DeactivateAccountUseCase);

        const result = await useCase.execute(DeactivateAccountCommand.of('acc-1'));

        expect(result.isSuccess()).toBe(true);
        expect(result.value().status).toBe(AccountStatus.INATIVA);
        expect(gateway.lastDeactivate?.id).toBe('acc-1');
    });

    it('ReactivateAccountUseCase reativa pela porta', async () => {
        const useCase = TestBed.inject(ReactivateAccountUseCase);

        const result = await useCase.execute(ReactivateAccountCommand.of('acc-1'));

        expect(result.isSuccess()).toBe(true);
        expect(result.value().status).toBe(AccountStatus.ATIVA);
        expect(gateway.lastReactivate?.id).toBe('acc-1');
    });
});
