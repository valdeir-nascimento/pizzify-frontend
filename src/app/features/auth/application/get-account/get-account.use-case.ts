import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { AccountView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AccountsGateway } from '../ports/accounts.gateway';
import { GetAccountQuery } from './get-account.query';

@Injectable()
export class GetAccountUseCase implements UseCase<GetAccountQuery, AccountView> {
    private readonly gateway = inject(AccountsGateway);

    execute(query: GetAccountQuery): Promise<Result<AccountView>> {
        return this.gateway.get(query);
    }
}
