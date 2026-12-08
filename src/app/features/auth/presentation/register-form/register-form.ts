import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { RegisterCommand } from '../../application/register/register.command';
import { RegisterUseCase } from '../../application/register/register.use-case';
import { SessionLauncher } from '../session-launcher';

@Component({
    selector: 'pz-register-form',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzInput, PzButton],
    templateUrl: './register-form.html',
    styleUrl: './register-form.scss',
})
export class RegisterForm {
    private readonly register = inject(RegisterUseCase);
    private readonly launcher = inject(SessionLauncher);

    readonly email = signal('');
    readonly password = signal('');
    readonly submitting = signal(false);
    readonly emailError = signal('');
    readonly passwordError = signal('');
    readonly generalError = signal('');

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetErrors();
        this.submitting.set(true);

        const command = RegisterCommand.of(this.email(), this.password());
        const result = await this.register.execute(command);
        this.submitting.set(false);

        result.fold(
            (session) => this.launcher.launch(session),
            (notification) => this.applyErrors(notification),
        );
    }

    private applyErrors(notification: Notification): void {
        const email = notification.byField('email')[0];
        const password = notification.byField('password')[0];
        if (email) {
            this.emailError.set(email.message);
        }
        if (password) {
            this.passwordError.set(password.message);
        }
        const general = notification.errors.find((e) => e.field === undefined);
        if (general) {
            this.generalError.set(general.message);
        }
    }

    private resetErrors(): void {
        this.emailError.set('');
        this.passwordError.set('');
        this.generalError.set('');
    }
}
