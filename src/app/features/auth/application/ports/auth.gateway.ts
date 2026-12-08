import { Result } from '@core/result';
import { SessionView } from '../common/views';
import { LoginCommand } from '../login/login.command';
import { RegisterCommand } from '../register/register.command';

export abstract class AuthGateway {
    abstract login(command: LoginCommand): Promise<Result<SessionView>>;
    abstract register(command: RegisterCommand): Promise<Result<SessionView>>;
}
