import { Account } from '../domain/account';
import { AccountPageView, AccountView } from '../application/common/views';
import { ProvisionAccountCommand } from '../application/provision-account/provision-account.command';
import { ListAccountsQuery } from '../application/list-accounts/list-accounts.query';
import { AccountPageDto, AccountResponseDto, ProvisionAccountRequestDto } from './accounts.dto';
import { RoleCodec } from './role-codec';

export const AccountsMapper = {
    toProvisionBody(command: ProvisionAccountCommand): ProvisionAccountRequestDto {
        return {
            loginIdentifier: (command.emailRaw ?? '').trim().toLowerCase(),
            password: command.passwordRaw,
            roles: command.roles.map((role) => RoleCodec.toApiRole(role)),
        };
    },

    toAccountView(dto: AccountResponseDto): AccountView {
        const account = Account.restore(
            dto.id,
            dto.loginIdentifier,
            RoleCodec.toRoles(dto.roles),
            RoleCodec.toStatus(dto.status),
            new Date(dto.createdAt),
            new Date(dto.updatedAt),
        );
        return {
            id: account.id.value,
            loginIdentifier: account.loginIdentifier.value,
            roles: account.roles,
            status: account.status,
            createdAt: account.createdAt,
            updatedAt: account.updatedAt,
        };
    },

    toAccountPageView(dto: AccountPageDto): AccountPageView {
        return {
            content: dto.content.map((item) => AccountsMapper.toAccountView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },

    toListParams(query: ListAccountsQuery): Record<string, string | number> {
        const params: Record<string, string | number> = {
            page: query.page,
            size: query.size,
        };
        if (query.role) {
            params['role'] = RoleCodec.toApiRole(query.role);
        }
        if (query.status) {
            params['status'] = RoleCodec.toApiStatus(query.status);
        }
        return params;
    },
};
