import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { AddressView } from '../common/views';
import { DeliveryAddressData, NewAddressInput } from '../../domain/delivery-address';
import { AddressesGateway } from '../ports/addresses.gateway';
import { UpdateAddressUseCase } from '../update-address/update-address.use-case';
import { UpdateAddressCommand } from '../update-address/update-address.command';
import { RemoveAddressUseCase } from '../remove-address/remove-address.use-case';
import { RemoveAddressCommand } from '../remove-address/remove-address.command';
import { SetDefaultAddressUseCase } from '../set-default-address/set-default-address.use-case';
import { SetDefaultAddressCommand } from '../set-default-address/set-default-address.command';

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
    updateCalled = false;
    lastUpdate: { addressId: string; data: DeliveryAddressData } | null = null;
    lastRemove: { customerId: string; addressId: string } | null = null;
    lastSetDefault: { customerId: string; addressId: string } | null = null;
    removeResult: Result<void> = Result.successVoid();

    async list(): Promise<Result<readonly AddressView[]>> {
        return Result.success<readonly AddressView[]>([]);
    }
    async add(): Promise<Result<AddressView>> {
        return Result.success(A_VIEW);
    }
    async update(_c: string, addressId: string, data: DeliveryAddressData): Promise<Result<AddressView>> {
        this.updateCalled = true;
        this.lastUpdate = { addressId, data };
        return Result.success({ ...A_VIEW, id: addressId });
    }
    async remove(customerId: string, addressId: string): Promise<Result<void>> {
        this.lastRemove = { customerId, addressId };
        return this.removeResult;
    }
    async setDefault(customerId: string, addressId: string): Promise<Result<AddressView>> {
        this.lastSetDefault = { customerId, addressId };
        return Result.success({ ...A_VIEW, id: addressId, isDefault: true });
    }
}

describe('Casos de uso de escrita de endereço', () => {
    let gateway: FakeAddressesGateway;

    beforeEach(() => {
        gateway = new FakeAddressesGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: AddressesGateway, useValue: gateway },
                UpdateAddressUseCase,
                RemoveAddressUseCase,
                SetDefaultAddressUseCase,
            ],
        });
    });

    describe('UpdateAddressUseCase', () => {
        it('valida e atualiza preservando o id', async () => {
            const result = await TestBed.inject(UpdateAddressUseCase).execute(
                UpdateAddressCommand.of('cus-1', 'addr-9', VALID),
            );
            expect(result.isSuccess()).toBe(true);
            expect(result.value().id).toBe('addr-9');
            expect(gateway.lastUpdate?.addressId).toBe('addr-9');
        });

        it('barra dados inválidos antes de tocar na porta', async () => {
            const result = await TestBed.inject(UpdateAddressUseCase).execute(
                UpdateAddressCommand.of('cus-1', 'addr-9', { ...VALID, zipCode: '123' }),
            );
            expect(result.isFailure()).toBe(true);
            expect(gateway.updateCalled).toBe(false);
        });
    });

    describe('RemoveAddressUseCase', () => {
        it('delega a remoção', async () => {
            const result = await TestBed.inject(RemoveAddressUseCase).execute(
                RemoveAddressCommand.of('cus-1', 'addr-1'),
            );
            expect(result.isSuccess()).toBe(true);
            expect(gateway.lastRemove).toEqual({ customerId: 'cus-1', addressId: 'addr-1' });
        });

        it('propaga a recusa do último endereço', async () => {
            gateway.removeResult = Result.failure<void>(
                Notification.create().add(
                    NotificationError.of('address.last_remaining', 'Não é possível remover o último endereço.'),
                ),
            );
            const result = await TestBed.inject(RemoveAddressUseCase).execute(
                RemoveAddressCommand.of('cus-1', 'addr-1'),
            );
            expect(result.isFailure()).toBe(true);
            expect(result.notification().errors[0].code).toBe('address.last_remaining');
        });
    });

    it('SetDefaultAddressUseCase define o padrão pela porta', async () => {
        const result = await TestBed.inject(SetDefaultAddressUseCase).execute(
            SetDefaultAddressCommand.of('cus-1', 'addr-2'),
        );
        expect(result.isSuccess()).toBe(true);
        expect(result.value().isDefault).toBe(true);
        expect(gateway.lastSetDefault).toEqual({ customerId: 'cus-1', addressId: 'addr-2' });
    });
});
