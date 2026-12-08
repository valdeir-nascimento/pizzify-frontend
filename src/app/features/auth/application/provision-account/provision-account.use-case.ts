import { Injectable, inject } from '@angular/core';
import { Notification, NotificationError, Result } from '@core/result';
import { Credentials } from '../../domain/credentials';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { AccountView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AccountsGateway } from '../ports/accounts.gateway';
import { ProvisionAccountCommand } from './provision-account.command';

@Injectable()
export class ProvisionAccountUseCase implements UseCase<ProvisionAccountCommand, AccountView> {
    private readonly gateway = inject(AccountsGateway);

    async execute(command: ProvisionAccountCommand): Promise<Result<AccountView>> {
        const validated = captureDomainErrors(() =>
            Credentials.of(command.emailRaw, command.passwordRaw),
        );
        let notification = validated.isFailure() ? validated.notification() : Notification.create();

        if (command.roles.length === 0) {
            notification = notification.add(
                NotificationError.of('auth.account.roles.required', 'Selecione ao menos um papel.', 'roles'),
            );
        }
        if (notification.hasErrors()) {
            return Result.failure<AccountView>(notification);
        }

        return this.gateway.provision(command);
    }
}
