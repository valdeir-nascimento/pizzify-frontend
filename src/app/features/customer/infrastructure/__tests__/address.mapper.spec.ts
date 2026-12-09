import { DeliveryAddressData } from '../../domain/delivery-address';
import { AddressResponseDto } from '../customer.dto';
import { AddressMapper } from '../address.mapper';

const dto: AddressResponseDto = {
    id: 'addr-1',
    street: 'Rua A',
    number: '100',
    complement: null,
    district: 'Centro',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01001000',
    default: true,
};

describe('AddressMapper', () => {
    it('toView mapeia default → isDefault', () => {
        const view = AddressMapper.toView(dto);
        expect(view.id).toBe('addr-1');
        expect(view.isDefault).toBe(true);
        expect(view.complement).toBeNull();
    });

    it('toViewList mapeia a lista', () => {
        const views = AddressMapper.toViewList([dto, { ...dto, id: 'addr-2', default: false }]);
        expect(views.map((v) => v.id)).toEqual(['addr-1', 'addr-2']);
        expect(views[1].isDefault).toBe(false);
    });

    it('toRequestBody traduz o VO (complement nulo → undefined)', () => {
        const data = DeliveryAddressData.of({
            street: 'Rua A',
            number: '100',
            district: 'Centro',
            city: 'São Paulo',
            state: 'sp',
            zipCode: '01001-000',
        });
        const body = AddressMapper.toRequestBody(data);
        expect(body).toEqual({
            street: 'Rua A',
            number: '100',
            complement: undefined,
            district: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01001-000',
        });
    });
});
