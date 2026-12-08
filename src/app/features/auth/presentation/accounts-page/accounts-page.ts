import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { AccountRole } from '../../domain/account-role';
import { AccountStatus } from '../../domain/account-status';
import { AccountView } from '../../application/common/views';
import { ListAccountsQuery } from '../../application/list-accounts/list-accounts.query';
import { ListAccountsUseCase } from '../../application/list-accounts/list-accounts.use-case';

/** Página (ADMIN) de listagem de contas com filtros por papel e status. */
@Component({
    selector: 'pz-accounts-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton],
    templateUrl: './accounts-page.html',
    styleUrl: './accounts-page.scss',
})
export class AccountsPage implements OnInit {
    private readonly listAccounts = inject(ListAccountsUseCase);

    readonly roles = Object.values(AccountRole);
    readonly statuses = Object.values(AccountStatus);

    readonly accounts = signal<readonly AccountView[]>([]);
    readonly loading = signal(false);
    readonly roleFilter = signal<AccountRole | ''>('');
    readonly statusFilter = signal<AccountStatus | ''>('');

    ngOnInit(): void {
        void this.reload();
    }

    onRoleFilter(value: string): void {
        this.roleFilter.set(value as AccountRole | '');
        void this.reload();
    }

    onStatusFilter(value: string): void {
        this.statusFilter.set(value as AccountStatus | '');
        void this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        const query = ListAccountsQuery.of({
            role: this.roleFilter() || null,
            status: this.statusFilter() || null,
        });
        const result = await this.listAccounts.execute(query);
        this.loading.set(false);
        result.fold(
            (page) => this.accounts.set(page.content),
            () => this.accounts.set([]),
        );
    }

    rolesLabel(account: AccountView): string {
        return account.roles.join(', ');
    }
}
