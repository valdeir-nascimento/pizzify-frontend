import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { CustomerOptionView } from '../application/common/views';
import { CustomersLookupGateway } from '../application/ports/customers-lookup.gateway';
import { LookupMapper } from './lookup.mapper';
import { CustomerLookupPageDto } from './order.dto';

@Injectable()
export class CustomersLookupHttpGateway extends CustomersLookupGateway {
    private readonly http = inject(HttpGateway);

    override async listActive(): Promise<Result<readonly CustomerOptionView[]>> {
        const result = await this.http.get<CustomerLookupPageDto>('/customers', {
            params: { status: 'ACTIVE', page: 0, size: 100 },
        });
        return result.map((page) => page.content.map(LookupMapper.toCustomerOption));
    }
}
