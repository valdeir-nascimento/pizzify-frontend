import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { CustomersGateway } from '../application/ports/customers.gateway';
import { CustomerPageView, CustomerView } from '../application/common/views';
import { CreateCustomerCommand } from '../application/create-customer/create-customer.command';
import { GetCustomerQuery } from '../application/get-customer/get-customer.query';
import { ListCustomersQuery } from '../application/list-customers/list-customers.query';
import { UpdateCustomerCommand } from '../application/update-customer/update-customer.command';
import { DeactivateCustomerCommand } from '../application/deactivate-customer/deactivate-customer.command';
import { CustomerPageDto, CustomerResponseDto } from './customer.dto';
import { CustomerMapper } from './customer.mapper';

@Injectable()
export class CustomersHttpGateway extends CustomersGateway {
    private readonly http = inject(HttpGateway);

    override async create(command: CreateCustomerCommand): Promise<Result<CustomerView>> {
        const result = await this.http.post<CustomerResponseDto>(
            '/customers',
            CustomerMapper.toCreateBody(command),
        );
        return result.map(CustomerMapper.toView);
    }

    override async get(query: GetCustomerQuery): Promise<Result<CustomerView>> {
        const result = await this.http.get<CustomerResponseDto>(`/customers/${query.id}`);
        return result.map(CustomerMapper.toView);
    }

    override async list(query: ListCustomersQuery): Promise<Result<CustomerPageView>> {
        const result = await this.http.get<CustomerPageDto>('/customers', {
            params: CustomerMapper.toListParams(query),
        });
        return result.map(CustomerMapper.toPageView);
    }

    override async update(command: UpdateCustomerCommand): Promise<Result<CustomerView>> {
        const result = await this.http.put<CustomerResponseDto>(
            `/customers/${command.id}`,
            CustomerMapper.toUpdateBody(command),
        );
        return result.map(CustomerMapper.toView);
    }

    override async deactivate(command: DeactivateCustomerCommand): Promise<Result<CustomerView>> {
        const result = await this.http.delete<void>(`/customers/${command.id}`);
        if (result.isFailure()) {
            return Result.failure<CustomerView>(result.notification());
        }
        // 204 sem corpo: relê o cliente para refletir o novo status (INATIVO).
        return this.get(GetCustomerQuery.of(command.id));
    }
}
