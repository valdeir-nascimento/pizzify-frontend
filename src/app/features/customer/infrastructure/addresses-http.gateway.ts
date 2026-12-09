import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { DeliveryAddressData } from '../domain/delivery-address';
import { AddressView } from '../application/common/views';
import { AddressesGateway } from '../application/ports/addresses.gateway';
import { AddressResponseDto } from './customer.dto';
import { AddressMapper } from './address.mapper';

@Injectable()
export class AddressesHttpGateway extends AddressesGateway {
    private readonly http = inject(HttpGateway);

    override async list(customerId: string): Promise<Result<readonly AddressView[]>> {
        const result = await this.http.get<AddressResponseDto[]>(this.base(customerId));
        return result.map(AddressMapper.toViewList);
    }

    override async add(customerId: string, data: DeliveryAddressData): Promise<Result<AddressView>> {
        const result = await this.http.post<AddressResponseDto>(
            this.base(customerId),
            AddressMapper.toRequestBody(data),
        );
        return result.map(AddressMapper.toView);
    }

    override async update(
        customerId: string,
        addressId: string,
        data: DeliveryAddressData,
    ): Promise<Result<AddressView>> {
        const result = await this.http.put<AddressResponseDto>(
            `${this.base(customerId)}/${addressId}`,
            AddressMapper.toRequestBody(data),
        );
        return result.map(AddressMapper.toView);
    }

    override async remove(customerId: string, addressId: string): Promise<Result<void>> {
        const result = await this.http.delete<void>(`${this.base(customerId)}/${addressId}`);
        if (result.isFailure()) {
            return Result.failure<void>(result.notification());
        }
        return Result.successVoid();
    }

    override async setDefault(customerId: string, addressId: string): Promise<Result<AddressView>> {
        const result = await this.http.put<AddressResponseDto>(
            `${this.base(customerId)}/${addressId}/default`,
            {},
        );
        return result.map(AddressMapper.toView);
    }

    private base(customerId: string): string {
        return `/customers/${customerId}/addresses`;
    }
}
