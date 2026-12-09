import { Money } from '../domain/money';
import { AddressOptionView, CustomerOptionView, ProductOptionView } from '../application/common/views';
import { AddressLookupDto, CustomerLookupDto, ProductLookupDto } from './order.dto';

export const LookupMapper = {
    toCustomerOption(dto: CustomerLookupDto): CustomerOptionView {
        return { id: dto.id, name: dto.name, phone: dto.phone ?? null };
    },

    toAddressOption(dto: AddressLookupDto): AddressOptionView {
        const complement = dto.complement ? `, ${dto.complement}` : '';
        return {
            id: dto.id,
            label: `${dto.street}, ${dto.number}${complement} - ${dto.district}, ${dto.city}/${dto.state}`,
        };
    },

    toProductOption(dto: ProductLookupDto): ProductOptionView {
        return { id: dto.id, name: dto.name, price: Money.of(dto.price) };
    },
};
