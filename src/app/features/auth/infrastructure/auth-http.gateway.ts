import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { publicRequest } from '@core/http/http-context';
import { Result } from '@core/result';
import { AuthGateway } from '../application/ports/auth.gateway';
import { LoginCommand } from '../application/login/login.command';
import { RegisterCommand } from '../application/register/register.command';
import { SessionView } from '../application/common/views';
import { AuthenticationResponseDto } from './auth.dto';
import { AuthMapper } from './auth.mapper';

@Injectable()
export class AuthHttpGateway extends AuthGateway {
    private readonly http = inject(HttpGateway);

    override async login(command: LoginCommand): Promise<Result<SessionView>> {
        const result = await this.http.post<AuthenticationResponseDto>(
            '/auth/login',
            AuthMapper.toLoginBody(command),
            { context: publicRequest() },
        );
        return result.map((dto) => AuthMapper.toSessionView(dto, normalize(command.emailRaw)));
    }

    override async register(command: RegisterCommand): Promise<Result<SessionView>> {
        const created = await this.http.post<unknown>(
            '/auth/register',
            AuthMapper.toRegisterBody(command),
            { context: publicRequest() },
        );
        if (created.isFailure()) {
            return Result.failure<SessionView>(created.notification());
        }
        // Autologin: a resposta de registro não traz token; autentica em seguida.
        return this.login(LoginCommand.of(command.emailRaw, command.passwordRaw));
    }
}

function normalize(email: string): string {
    return (email ?? '').trim().toLowerCase();
}
