import { AddressView, CustomerPageView, CustomerView } from '../application/common/views';
import { CreateCustomerCommand } from '../application/create-customer/create-customer.command';
import { ListCustomersQuery } from '../application/list-customers/list-customers.query';
import { UpdateCustomerCommand } from '../application/update-customer/update-customer.command';
import { Customer } from '../domain/customer';
import {
    AddressResponseDto,
    CreateCustomerRequestDto,
    CustomerPageDto,
    CustomerResponseDto,
    UpdateCustomerRequestDto,
} from './customer.dto';
import { StatusCodec } from './status-codec';

export const CustomerMapper = {
    toCreateBody(command: CreateCustomerCommand): CreateCustomerRequestDto {
        return {
            name: command.nameRaw.trim(),
            email: command.emailRaw.trim().toLowerCase(),
            phone: command.phoneRaw.trim(),
            addresses: command.addresses.map((address) => ({
                street: address.street.trim(),
                number: address.number.trim(),
                complement: address.complement?.trim() || undefined,
                district: address.district.trim(),
                city: address.city.trim(),
                state: address.state.trim().toUpperCase(),
                zipCode: address.zipCode.trim(),
            })),
        };
    },

    toUpdateBody(command: UpdateCustomerCommand): UpdateCustomerRequestDto {
        return {
            name: command.nameRaw.trim(),
            email: command.emailRaw.trim().toLowerCase(),
            phone: command.phoneRaw.trim(),
        };
    },

    toView(dto: CustomerResponseDto): CustomerView {
        const addresses: AddressView[] = dto.addresses.map((address) => toAddressView(address));
        const customer = Customer.restore({
            id: dto.id,
            name: dto.name,
            email: dto.email,
            phone: dto.phone,
            status: StatusCodec.toStatus(dto.status),
            addresses,
            createdAt: new Date(dto.createdAt),
            updatedAt: new Date(dto.updatedAt),
        });
        return {
            id: customer.id!.value,
            name: customer.name.value,
            email: customer.email.value,
            phone: customer.phone.value,
            status: customer.status,
            addresses: customer.readAddresses as readonly AddressView[],
            createdAt: customer.createdAt as Date,
            updatedAt: customer.updatedAt as Date,
        };
    },

    toPageView(dto: CustomerPageDto): CustomerPageView {
        return {
            content: dto.content.map((item) => CustomerMapper.toView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },

    toListParams(query: ListCustomersQuery): Record<string, string | number> {
        return { page: query.page, size: query.size };
    },
};

function toAddressView(dto: AddressResponseDto): AddressView {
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
}
