import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { AddressView } from '../../common/views';
import { DeliveryAddressData, NewAddressInput } from '../../../domain/delivery-address';
import { AddressesGateway } from '../../ports/addresses.gateway';
import { AddAddressUseCase } from '../add-address.use-case';
import { AddAddressCommand } from '../add-address.command';

const A_VIEW: AddressView = {
    id: 'addr-1',
    street: 'Rua A',
    number: '100',
    complement: null,
    district: 'Centro',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01001000',
    isDefault: true,
};

const VALID: NewAddressInput = {
    street: 'Rua A',
    number: '100',
    district: 'Centro',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01001000',
};

class FakeAddressesGateway extends AddressesGateway {
    addResult: Result<AddressView> = Result.success(A_VIEW);
    addCalled = false;
    lastData: DeliveryAddressData | null = null;
    async list(): Promise<Result<readonly AddressView[]>> {
        return Result.success<readonly AddressView[]>([]);
    }
    async add(_customerId: string, data: DeliveryAddressData): Promise<Result<AddressView>> {
        this.addCalled = true;
        this.lastData = data;
        return this.addResult;
    }
    async update(): Promise<Result<AddressView>> {
        return Result.success(A_VIEW);
    }
    async remove(): Promise<Result<void>> {
        return Result.successVoid();
    }
    async setDefault(): Promise<Result<AddressView>> {
        return Result.success(A_VIEW);
    }
}

describe('AddAddressUseCase', () => {
    let gateway: FakeAddressesGateway;

    beforeEach(() => {
        gateway = new FakeAddressesGateway();
        TestBed.configureTestingModule({
            providers: [{ provide: AddressesGateway, useValue: gateway }, AddAddressUseCase],
        });
    });

    it('valida e adiciona quando os dados são válidos', async () => {
        const result = await TestBed.inject(AddAddressUseCase).execute(
            AddAddressCommand.of('cus-1', VALID),
        );
        expect(result.isSuccess()).toBe(true);
        expect(gateway.addCalled).toBe(true);
        expect(gateway.lastData).toBeInstanceOf(DeliveryAddressData);
    });

    it('barra dados inválidos antes de tocar na porta (erros acumulados)', async () => {
        const result = await TestBed.inject(AddAddressUseCase).execute(
            AddAddressCommand.of('cus-1', { ...VALID, state: 'ABC', zipCode: '' }),
        );
        expect(result.isFailure()).toBe(true);
        expect(result.notification().byField('state').length).toBe(1);
        expect(result.notification().byField('zipCode').length).toBe(1);
        expect(gateway.addCalled).toBe(false);
    });

    it('propaga a recusa do backend (cliente inativo)', async () => {
        gateway.addResult = Result.failure<AddressView>(
            Notification.create().add(NotificationError.of('customer.inactive', 'Cliente inativo.')),
        );
        const result = await TestBed.inject(AddAddressUseCase).execute(
            AddAddressCommand.of('cus-1', VALID),
        );
        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].code).toBe('customer.inactive');
    });
});
