import { Injectable, inject } from '@angular/core';
import { Notification, NotificationError, Result } from '@core/result';
import { Credentials } from '../../domain/credentials';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { SessionView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AuthGateway } from '../ports/auth.gateway';
import { LoginCommand } from './login.command';

@Injectable()
export class LoginUseCase implements UseCase<LoginCommand, SessionView> {
    private readonly gateway = inject(AuthGateway);

    async execute(command: LoginCommand): Promise<Result<SessionView>> {
        const validated = captureDomainErrors(() =>
            Credentials.of(command.emailRaw, command.passwordRaw),
        );
        if (validated.isFailure()) {
            return Result.failure<SessionView>(validated.notification());
        }

        const result = await this.gateway.login(command);
        if (result.isFailure() && isAuthFailure(result.notification())) {
            return Result.failure<SessionView>(genericCredentialError());
        }
        return result;
    }
}

function isAuthFailure(notification: Notification): boolean {
    return notification
        .codes()
        .some((code) => code.startsWith('auth.') || code.includes('unauthenticated'));
}

function genericCredentialError(): Notification {
    return Notification.create().add(
        NotificationError.of(
            'auth.credentials.invalid',
            'Credencial inválida. Verifique o e-mail e a senha.',
        ),
    );
}
