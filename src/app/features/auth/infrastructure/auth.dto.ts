export interface LoginRequestDto {
    readonly loginIdentifier: string;
    readonly password: string;
}

export interface RegisterCustomerRequestDto {
    readonly loginIdentifier: string;
    readonly password: string;
}

export interface AuthenticationResponseDto {
    readonly accessToken: string;
    readonly tokenType: string;
    readonly expiresAt: string;
    readonly roles: readonly string[];
}
