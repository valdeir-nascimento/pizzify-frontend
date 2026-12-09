import { CustomerStatus } from '../../domain/customer-status';

export interface AddressView {
    readonly id: string;
    readonly street: string;
    readonly number: string;
    readonly complement: string | null;
    readonly district: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
    readonly isDefault: boolean;
}

export interface CustomerView {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly status: CustomerStatus;
    readonly addresses: readonly AddressView[];
    readonly createdAt: Date;
    readonly updatedAt: Date;
}

export interface CustomerPageView {
    readonly content: readonly CustomerView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
