import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { AccountsGateway } from '../application/ports/accounts.gateway';
import { AccountPageView, AccountView } from '../application/common/views';
import { ProvisionAccountCommand } from '../application/provision-account/provision-account.command';
import { ListAccountsQuery } from '../application/list-accounts/list-accounts.query';
import { GetAccountQuery } from '../application/get-account/get-account.query';
import { DeactivateAccountCommand } from '../application/deactivate-account/deactivate-account.command';
import { ReactivateAccountCommand } from '../application/reactivate-account/reactivate-account.command';
import { AccountPageDto, AccountResponseDto } from './accounts.dto';
import { AccountsMapper } from './accounts.mapper';

@Injectable()
export class AccountsHttpGateway extends AccountsGateway {
    private readonly http = inject(HttpGateway);

    override async provision(command: ProvisionAccountCommand): Promise<Result<AccountView>> {
        const result = await this.http.post<AccountResponseDto>(
            '/accounts',
            AccountsMapper.toProvisionBody(command),
        );
        return result.map(AccountsMapper.toAccountView);
    }

    override async list(query: ListAccountsQuery): Promise<Result<AccountPageView>> {
        const result = await this.http.get<AccountPageDto>('/accounts', {
            params: AccountsMapper.toListParams(query),
        });
        return result.map(AccountsMapper.toAccountPageView);
    }

    override async get(query: GetAccountQuery): Promise<Result<AccountView>> {
        const result = await this.http.get<AccountResponseDto>(`/accounts/${query.id}`);
        return result.map(AccountsMapper.toAccountView);
    }

    override async deactivate(command: DeactivateAccountCommand): Promise<Result<AccountView>> {
        const result = await this.http.post<AccountResponseDto>(
            `/accounts/${command.id}/deactivate`,
            {},
        );
        return result.map(AccountsMapper.toAccountView);
    }

    override async reactivate(command: ReactivateAccountCommand): Promise<Result<AccountView>> {
        const result = await this.http.post<AccountResponseDto>(
            `/accounts/${command.id}/reactivate`,
            {},
        );
        return result.map(AccountsMapper.toAccountView);
    }
}
