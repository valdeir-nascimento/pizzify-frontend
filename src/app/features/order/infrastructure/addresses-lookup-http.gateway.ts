import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { AddressOptionView } from '../application/common/views';
import { AddressesLookupGateway } from '../application/ports/addresses-lookup.gateway';
import { LookupMapper } from './lookup.mapper';
import { AddressLookupDto } from './order.dto';

@Injectable()
export class AddressesLookupHttpGateway extends AddressesLookupGateway {
    private readonly http = inject(HttpGateway);

    override async listByCustomer(customerId: string): Promise<Result<readonly AddressOptionView[]>> {
        const result = await this.http.get<AddressLookupDto[]>(`/customers/${customerId}/addresses`);
        return result.map((list) => list.map(LookupMapper.toAddressOption));
    }
}
