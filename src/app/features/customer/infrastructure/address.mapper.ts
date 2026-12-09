import { AddressView } from '../application/common/views';
import { DeliveryAddressData } from '../domain/delivery-address';
import { AddressRequestDto, AddressResponseDto } from './customer.dto';

export const AddressMapper = {
    toView(dto: AddressResponseDto): AddressView {
        return {
            id: dto.id,
            street: dto.street,
            number: dto.number,
            complement: dto.complement,
            district: dto.district,
            city: dto.city,
            state: dto.state,
            zipCode: dto.zipCode,
            isDefault: dto.default,
        };
    },

    toViewList(dtos: readonly AddressResponseDto[]): AddressView[] {
        return dtos.map((dto) => AddressMapper.toView(dto));
    },

    toRequestBody(data: DeliveryAddressData): AddressRequestDto {
        return {
            street: data.street,
            number: data.number,
            complement: data.complement ?? undefined,
            district: data.district,
            city: data.city,
            state: data.state,
            zipCode: data.zipCode,
        };
    },
};
