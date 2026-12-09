export interface AddressRequestDto {
    readonly street: string;
    readonly number: string;
    readonly complement?: string;
    readonly district: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
}

export interface CreateCustomerRequestDto {
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly addresses: readonly AddressRequestDto[];
}

export interface UpdateCustomerRequestDto {
    readonly name: string;
    readonly email: string;
    readonly phone: string;
}

export interface AddressResponseDto {
    readonly id: string;
    readonly street: string;
    readonly number: string;
    readonly complement: string | null;
    readonly district: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
    readonly default: boolean;
}

export interface CustomerResponseDto {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly status: string;
    readonly addresses: readonly AddressResponseDto[];
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface CepLookupResponseDto {
    readonly cep: string;
    readonly street: string;
    readonly district: string;
    readonly city: string;
    readonly state: string;
}

export interface CustomerPageDto {
    readonly content: readonly CustomerResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
