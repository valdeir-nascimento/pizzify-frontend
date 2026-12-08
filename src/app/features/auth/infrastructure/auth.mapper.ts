import { LoginCommand } from '../application/login/login.command';
import { RegisterCommand } from '../application/register/register.command';
import { SessionView } from '../application/common/views';
import {
    AuthenticationResponseDto,
    LoginRequestDto,
    RegisterCustomerRequestDto,
} from './auth.dto';
import { RoleCodec } from './role-codec';

export const AuthMapper = {
    toLoginBody(command: LoginCommand): LoginRequestDto {
        return { loginIdentifier: normalize(command.emailRaw), password: command.passwordRaw };
    },

    toRegisterBody(command: RegisterCommand): RegisterCustomerRequestDto {
        return { loginIdentifier: normalize(command.emailRaw), password: command.passwordRaw };
    },

    toSessionView(dto: AuthenticationResponseDto, subject: string): SessionView {
        return {
            accessToken: dto.accessToken,
            expiresAt: new Date(dto.expiresAt),
            roles: RoleCodec.toRoles(dto.roles),
            subject,
        };
    },
};

function normalize(email: string): string {
    return (email ?? '').trim().toLowerCase();
}
