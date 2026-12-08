import { Command } from '../common/use-case';

export class RegisterCommand implements Command {
    private constructor(
        readonly emailRaw: string,
        readonly passwordRaw: string,
    ) {}

    static of(emailRaw: string, passwordRaw: string): RegisterCommand {
        return new RegisterCommand(emailRaw, passwordRaw);
    }
}
