import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { AccountView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AccountsGateway } from '../ports/accounts.gateway';
import { ReactivateAccountCommand } from './reactivate-account.command';

@Injectable()
export class ReactivateAccountUseCase implements UseCase<ReactivateAccountCommand, AccountView> {
    private readonly gateway = inject(AccountsGateway);

    execute(command: ReactivateAccountCommand): Promise<Result<AccountView>> {
        return this.gateway.reactivate(command);
    }
}
