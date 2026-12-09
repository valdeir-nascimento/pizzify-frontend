import { TestBed } from '@angular/core/testing';
import { Result } from '@core/result';
import { AddressView } from '../../common/views';
import { AddressesGateway } from '../../ports/addresses.gateway';
import { ListAddressesUseCase } from '../list-addresses.use-case';
import { ListAddressesQuery } from '../list-addresses.query';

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

class FakeAddressesGateway extends AddressesGateway {
    lastCustomerId: string | null = null;
    async list(customerId: string): Promise<Result<readonly AddressView[]>> {
        this.lastCustomerId = customerId;
        return Result.success<readonly AddressView[]>([A_VIEW]);
    }
    async add(): Promise<Result<AddressView>> {
        return Result.success(A_VIEW);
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

describe('ListAddressesUseCase', () => {
    let gateway: FakeAddressesGateway;

    beforeEach(() => {
        gateway = new FakeAddressesGateway();
        TestBed.configureTestingModule({
            providers: [{ provide: AddressesGateway, useValue: gateway }, ListAddressesUseCase],
        });
    });

    it('delega a listagem ao gateway pelo id do cliente', async () => {
        const result = await TestBed.inject(ListAddressesUseCase).execute(ListAddressesQuery.of('cus-1'));
        expect(result.isSuccess()).toBe(true);
        expect(result.value().map((a) => a.id)).toEqual(['addr-1']);
        expect(gateway.lastCustomerId).toBe('cus-1');
    });
});
