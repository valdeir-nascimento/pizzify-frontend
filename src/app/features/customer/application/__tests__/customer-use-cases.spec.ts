import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { CustomerPageView, CustomerView } from '../common/views';
import { CustomerStatus } from '../../domain/customer-status';
import { CustomersGateway } from '../ports/customers.gateway';
import { CreateCustomerCommand } from '../create-customer/create-customer.command';
import { CreateCustomerUseCase } from '../create-customer/create-customer.use-case';
import { GetCustomerQuery } from '../get-customer/get-customer.query';
import { GetCustomerUseCase } from '../get-customer/get-customer.use-case';
import { ListCustomersQuery } from '../list-customers/list-customers.query';
import { ListCustomersUseCase } from '../list-customers/list-customers.use-case';
import { UpdateCustomerCommand } from '../update-customer/update-customer.command';
import { UpdateCustomerUseCase } from '../update-customer/update-customer.use-case';
import { DeactivateCustomerCommand } from '../deactivate-customer/deactivate-customer.command';
import { DeactivateCustomerUseCase } from '../deactivate-customer/deactivate-customer.use-case';
import { NewAddressInput } from '../../domain/delivery-address';

const A_CUSTOMER: CustomerView = {
    id: 'cus-1',
    name: 'Maria Silva',
    email: 'maria@exemplo.com',
    phone: '11999998888',
    status: CustomerStatus.ATIVO,
    addresses: [],
    createdAt: new Date('2026-12-08T12:00:00Z'),
    updatedAt: new Date('2026-12-08T12:00:00Z'),
};

const A_PAGE: CustomerPageView = {
    content: [A_CUSTOMER],
    page: 0,
    size: 20,
    totalElements: 1,
    totalPages: 1,
};

const VALID_ADDRESS: NewAddressInput = {
    street: 'Rua A',
    number: '100',
    district: 'Centro',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01001000',
};

class FakeCustomersGateway extends CustomersGateway {
    createResult: Result<CustomerView> = Result.success(A_CUSTOMER);
    updateResult: Result<CustomerView> = Result.success(A_CUSTOMER);
    createCalled = false;
    updateCalled = false;
    lastGet: GetCustomerQuery | null = null;
    lastList: ListCustomersQuery | null = null;
    lastDeactivate: DeactivateCustomerCommand | null = null;

    async create(): Promise<Result<CustomerView>> {
        this.createCalled = true;
        return this.createResult;
    }
    async get(query: GetCustomerQuery): Promise<Result<CustomerView>> {
        this.lastGet = query;
        return Result.success(A_CUSTOMER);
    }
    async list(query: ListCustomersQuery): Promise<Result<CustomerPageView>> {
        this.lastList = query;
        return Result.success(A_PAGE);
    }
    async update(): Promise<Result<CustomerView>> {
        this.updateCalled = true;
        return this.updateResult;
    }
    async deactivate(command: DeactivateCustomerCommand): Promise<Result<CustomerView>> {
        this.lastDeactivate = command;
        return Result.success({ ...A_CUSTOMER, status: CustomerStatus.INATIVO });
    }
}

describe('Casos de uso de cliente', () => {
    let gateway: FakeCustomersGateway;

    beforeEach(() => {
        gateway = new FakeCustomersGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: CustomersGateway, useValue: gateway },
                CreateCustomerUseCase,
                GetCustomerUseCase,
                ListCustomersUseCase,
                UpdateCustomerUseCase,
                DeactivateCustomerUseCase,
            ],
        });
    });

    describe('CreateCustomerUseCase', () => {
        it('valida e cria quando os dados são válidos', async () => {
            const useCase = TestBed.inject(CreateCustomerUseCase);
            const result = await useCase.execute(
                CreateCustomerCommand.of('Maria Silva', 'maria@exemplo.com', '11999998888', [VALID_ADDRESS]),
            );
            expect(result.isSuccess()).toBe(true);
            expect(gateway.createCalled).toBe(true);
        });

        it('falha na validação local (sem endereço) sem tocar na porta', async () => {
            const useCase = TestBed.inject(CreateCustomerUseCase);
            const result = await useCase.execute(
                CreateCustomerCommand.of('Maria Silva', 'maria@exemplo.com', '11999998888', []),
            );
            expect(result.isFailure()).toBe(true);
            expect(result.notification().byField('addresses').length).toBe(1);
            expect(gateway.createCalled).toBe(false);
        });

        it('propaga a duplicidade do backend', async () => {
            gateway.createResult = Result.failure<CustomerView>(
                Notification.create().add(
                    NotificationError.of('customer.email.duplicated', 'E-mail já em uso.', 'email'),
                ),
            );
            const useCase = TestBed.inject(CreateCustomerUseCase);
            const result = await useCase.execute(
                CreateCustomerCommand.of('Maria Silva', 'maria@exemplo.com', '11999998888', [VALID_ADDRESS]),
            );
            expect(result.isFailure()).toBe(true);
            expect(result.notification().byField('email').length).toBe(1);
        });
    });

    describe('UpdateCustomerUseCase', () => {
        it('valida nome/e-mail/telefone antes de atualizar', async () => {
            const useCase = TestBed.inject(UpdateCustomerUseCase);
            const result = await useCase.execute(UpdateCustomerCommand.of('cus-1', 'A', 'x', '1'));
            expect(result.isFailure()).toBe(true);
            expect(gateway.updateCalled).toBe(false);
        });

        it('atualiza quando válido', async () => {
            const useCase = TestBed.inject(UpdateCustomerUseCase);
            const result = await useCase.execute(
                UpdateCustomerCommand.of('cus-1', 'Maria Silva', 'maria@exemplo.com', '11999998888'),
            );
            expect(result.isSuccess()).toBe(true);
            expect(gateway.updateCalled).toBe(true);
        });
    });

    it('GetCustomerUseCase delega a consulta por id', async () => {
        const result = await TestBed.inject(GetCustomerUseCase).execute(GetCustomerQuery.of('cus-1'));
        expect(result.isSuccess()).toBe(true);
        expect(gateway.lastGet?.id).toBe('cus-1');
    });

    it('ListCustomersUseCase delega a consulta paginada', async () => {
        const result = await TestBed.inject(ListCustomersUseCase).execute(ListCustomersQuery.of({ page: 2 }));
        expect(result.isSuccess()).toBe(true);
        expect(gateway.lastList?.page).toBe(2);
    });

    it('DeactivateCustomerUseCase desativa pela porta', async () => {
        const result = await TestBed.inject(DeactivateCustomerUseCase).execute(
            DeactivateCustomerCommand.of('cus-1'),
        );
        expect(result.isSuccess()).toBe(true);
        expect(result.value().status).toBe(CustomerStatus.INATIVO);
        expect(gateway.lastDeactivate?.id).toBe('cus-1');
    });
});
