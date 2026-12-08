import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Result } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { AccountStatus } from '../../domain/account-status';
import { AccountView } from '../../application/common/views';
import { GetAccountQuery } from '../../application/get-account/get-account.query';
import { GetAccountUseCase } from '../../application/get-account/get-account.use-case';
import { DeactivateAccountCommand } from '../../application/deactivate-account/deactivate-account.command';
import { DeactivateAccountUseCase } from '../../application/deactivate-account/deactivate-account.use-case';
import { ReactivateAccountCommand } from '../../application/reactivate-account/reactivate-account.command';
import { ReactivateAccountUseCase } from '../../application/reactivate-account/reactivate-account.use-case';

/** Detalhe (ADMIN) de uma conta: dados (sem senha) e ações de desativar/reativar. */
@Component({
    selector: 'pz-account-detail',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, DatePipe, PzPanel, PzButton],
    templateUrl: './account-detail.html',
    styleUrl: './account-detail.scss',
})
export class AccountDetail implements OnInit {
    // Vinculado pela rota (withComponentInputBinding): /admin/contas/:id
    readonly id = input.required<string>();

    private readonly getAccount = inject(GetAccountUseCase);
    private readonly deactivate = inject(DeactivateAccountUseCase);
    private readonly reactivate = inject(ReactivateAccountUseCase);

    readonly account = signal<AccountView | null>(null);
    readonly working = signal(false);
    readonly error = signal('');

    ngOnInit(): void {
        void this.load();
    }

    isActive(): boolean {
        return this.account()?.status === AccountStatus.ATIVA;
    }

    rolesLabel(): string {
        return this.account()?.roles.join(', ') ?? '';
    }

    async onDeactivate(): Promise<void> {
        await this.mutate(() =>
            this.deactivate.execute(DeactivateAccountCommand.of(this.id())),
        );
    }

    async onReactivate(): Promise<void> {
        await this.mutate(() =>
            this.reactivate.execute(ReactivateAccountCommand.of(this.id())),
        );
    }

    private async load(): Promise<void> {
        this.error.set('');
        const result = await this.getAccount.execute(GetAccountQuery.of(this.id()));
        result.fold(
            (account) => this.account.set(account),
            (notification) => this.error.set(notification.errors[0]?.message ?? ''),
        );
    }

    private async mutate(action: () => Promise<Result<AccountView>>): Promise<void> {
        this.working.set(true);
        this.error.set('');
        const result = await action();
        this.working.set(false);
        result.fold(
            (account) => this.account.set(account),
            (notification) => this.error.set(notification.errors[0]?.message ?? ''),
        );
    }
}
