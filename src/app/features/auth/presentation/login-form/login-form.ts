import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { LoginCommand } from '../../application/login/login.command';
import { LoginUseCase } from '../../application/login/login.use-case';
import { SessionLauncher } from '../session-launcher';

@Component({
    selector: 'pz-login-form',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzInput, PzButton],
    templateUrl: './login-form.html',
    styleUrl: './login-form.scss',
})
export class LoginForm {
    private readonly login = inject(LoginUseCase);
    private readonly launcher = inject(SessionLauncher);
    private readonly route = inject(ActivatedRoute);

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

        const command = LoginCommand.of(this.email(), this.password());
        const result = await this.login.execute(command);
        this.submitting.set(false);

        result.fold(
            (session) => {
                const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
                this.launcher.launch(session, returnUrl);
            },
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
