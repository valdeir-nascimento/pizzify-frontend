import { Command } from '../common/use-case';

export class LoginCommand implements Command {
    private constructor(
        readonly emailRaw: string,
        readonly passwordRaw: string,
    ) {}

    static of(emailRaw: string, passwordRaw: string): LoginCommand {
        return new LoginCommand(emailRaw, passwordRaw);
    }
}
