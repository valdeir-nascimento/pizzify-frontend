import { Result } from '@core/result';
import { AccountPageView, AccountView } from '../common/views';
import { ProvisionAccountCommand } from '../provision-account/provision-account.command';
import { ListAccountsQuery } from '../list-accounts/list-accounts.query';
import { GetAccountQuery } from '../get-account/get-account.query';
import { DeactivateAccountCommand } from '../deactivate-account/deactivate-account.command';
import { ReactivateAccountCommand } from '../reactivate-account/reactivate-account.command';

export abstract class AccountsGateway {
    abstract provision(command: ProvisionAccountCommand): Promise<Result<AccountView>>;
    abstract list(query: ListAccountsQuery): Promise<Result<AccountPageView>>;
    abstract get(query: GetAccountQuery): Promise<Result<AccountView>>;
    abstract deactivate(command: DeactivateAccountCommand): Promise<Result<AccountView>>;
    abstract reactivate(command: ReactivateAccountCommand): Promise<Result<AccountView>>;
}
