import { AccountRole } from '../../domain/account-role';
import { Command } from '../common/use-case';

export class ProvisionAccountCommand implements Command {
    private constructor(
        readonly emailRaw: string,
        readonly passwordRaw: string,
        readonly roles: readonly AccountRole[],
    ) {}

    static of(
        emailRaw: string,
        passwordRaw: string,
        roles: readonly AccountRole[],
    ): ProvisionAccountCommand {
        return new ProvisionAccountCommand(emailRaw, passwordRaw, roles);
    }
}
