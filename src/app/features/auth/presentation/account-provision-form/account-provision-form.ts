import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { AccountRole, PROVISIONABLE_ROLES } from '../../domain/account-role';
import { ProvisionAccountCommand } from '../../application/provision-account/provision-account.command';
import { ProvisionAccountUseCase } from '../../application/provision-account/provision-account.use-case';

/** Formulário (ADMIN) de provisão de conta de equipe/admin (≥ 1 papel). */
@Component({
    selector: 'pz-account-provision-form',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzInput, PzButton, PzPanel],
    templateUrl: './account-provision-form.html',
    styleUrl: './account-provision-form.scss',
})
export class AccountProvisionForm {
    private readonly provision = inject(ProvisionAccountUseCase);
    private readonly router = inject(Router);

    readonly provisionableRoles = PROVISIONABLE_ROLES;

    readonly email = signal('');
    readonly password = signal('');
    readonly selectedRoles = signal<readonly AccountRole[]>([]);
    readonly submitting = signal(false);
    readonly emailError = signal('');
    readonly passwordError = signal('');
    readonly rolesError = signal('');
    readonly generalError = signal('');

    isSelected(role: AccountRole): boolean {
        return this.selectedRoles().includes(role);
    }

    toggleRole(role: AccountRole): void {
        this.selectedRoles.update((roles) =>
            roles.includes(role) ? roles.filter((r) => r !== role) : [...roles, role],
        );
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetErrors();
        this.submitting.set(true);

        const command = ProvisionAccountCommand.of(
            this.email(),
            this.password(),
            this.selectedRoles(),
        );
        const result = await this.provision.execute(command);
        this.submitting.set(false);

        result.fold(
            () => void this.router.navigate(['/admin/contas']),
            (notification) => this.applyErrors(notification),
        );
    }

    private applyErrors(notification: Notification): void {
        this.emailError.set(notification.byField('email')[0]?.message ?? '');
        this.passwordError.set(notification.byField('password')[0]?.message ?? '');
        this.rolesError.set(notification.byField('roles')[0]?.message ?? '');
        const general = notification.errors.find((e) => e.field === undefined);
        if (general) {
            this.generalError.set(general.message);
        }
    }

    private resetErrors(): void {
        this.emailError.set('');
        this.passwordError.set('');
        this.rolesError.set('');
        this.generalError.set('');
    }
}
