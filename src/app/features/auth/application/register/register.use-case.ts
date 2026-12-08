import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { Credentials } from '../../domain/credentials';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { SessionView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AuthGateway } from '../ports/auth.gateway';
import { RegisterCommand } from './register.command';

@Injectable()
export class RegisterUseCase implements UseCase<RegisterCommand, SessionView> {
    private readonly gateway = inject(AuthGateway);

    async execute(command: RegisterCommand): Promise<Result<SessionView>> {
        const validated = captureDomainErrors(() =>
            Credentials.of(command.emailRaw, command.passwordRaw),
        );
        if (validated.isFailure()) {
            return Result.failure<SessionView>(validated.notification());
        }
        return this.gateway.register(command);
    }
}
