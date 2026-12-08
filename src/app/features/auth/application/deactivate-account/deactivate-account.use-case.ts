import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { AccountView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AccountsGateway } from '../ports/accounts.gateway';
import { DeactivateAccountCommand } from './deactivate-account.command';

@Injectable()
export class DeactivateAccountUseCase implements UseCase<DeactivateAccountCommand, AccountView> {
    private readonly gateway = inject(AccountsGateway);

    execute(command: DeactivateAccountCommand): Promise<Result<AccountView>> {
        return this.gateway.deactivate(command);
    }
}
