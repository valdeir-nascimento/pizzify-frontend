export interface ProvisionAccountRequestDto {
    readonly loginIdentifier: string;
    readonly password: string;
    readonly roles: readonly string[];
}

export interface AccountResponseDto {
    readonly id: string;
    readonly loginIdentifier: string;
    readonly roles: readonly string[];
    readonly status: string;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface AccountPageDto {
    readonly content: readonly AccountResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
