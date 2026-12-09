import { Result } from '@core/result';
import { CustomerPageView, CustomerView } from '../common/views';
import { CreateCustomerCommand } from '../create-customer/create-customer.command';
import { GetCustomerQuery } from '../get-customer/get-customer.query';
import { ListCustomersQuery } from '../list-customers/list-customers.query';
import { UpdateCustomerCommand } from '../update-customer/update-customer.command';
import { DeactivateCustomerCommand } from '../deactivate-customer/deactivate-customer.command';

export abstract class CustomersGateway {
    abstract create(command: CreateCustomerCommand): Promise<Result<CustomerView>>;
    abstract get(query: GetCustomerQuery): Promise<Result<CustomerView>>;
    abstract list(query: ListCustomersQuery): Promise<Result<CustomerPageView>>;
    abstract update(command: UpdateCustomerCommand): Promise<Result<CustomerView>>;
    abstract deactivate(command: DeactivateCustomerCommand): Promise<Result<CustomerView>>;
}
