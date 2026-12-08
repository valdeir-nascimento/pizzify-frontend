import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { AccountPageView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AccountsGateway } from '../ports/accounts.gateway';
import { ListAccountsQuery } from './list-accounts.query';

@Injectable()
export class ListAccountsUseCase implements UseCase<ListAccountsQuery, AccountPageView> {
    private readonly gateway = inject(AccountsGateway);

    execute(query: ListAccountsQuery): Promise<Result<AccountPageView>> {
        return this.gateway.list(query);
    }
}
