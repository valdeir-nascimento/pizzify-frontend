import { CustomerId } from './customer-id';
import { CustomerName } from './customer-name';
import { CustomerStatus } from './customer-status';
import { DeliveryAddress, DeliveryAddressData, NewAddressInput } from './delivery-address';
import { AggregatedDomainError, DomainError } from './domain-error';
import { Email } from './email';
import { Phone } from './phone';

interface CustomerProps {
    readonly id: CustomerId | null;
    readonly name: CustomerName;
    readonly email: Email;
    readonly phone: Phone;
    readonly status: CustomerStatus;
    readonly addresses: readonly DeliveryAddressData[];
    readonly readAddresses: readonly DeliveryAddress[];
    readonly createdAt: Date | null;
    readonly updatedAt: Date | null;
}

export interface RestoreCustomerProps {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly status: CustomerStatus;
    readonly addresses: readonly DeliveryAddress[];
    readonly createdAt: Date;
    readonly updatedAt: Date;
}

export class Customer {
    readonly id: CustomerId | null;
    readonly name: CustomerName;
    readonly email: Email;
    readonly phone: Phone;
    readonly status: CustomerStatus;
    readonly addresses: readonly DeliveryAddressData[];
    readonly readAddresses: readonly DeliveryAddress[];
    readonly createdAt: Date | null;
    readonly updatedAt: Date | null;

    private constructor(props: CustomerProps) {
        this.id = props.id;
        this.name = props.name;
        this.email = props.email;
        this.phone = props.phone;
        this.status = props.status;
        this.addresses = props.addresses;
        this.readAddresses = props.readAddresses;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }

    static create(
        nameRaw: string,
        emailRaw: string,
        phoneRaw: string,
        addresses: readonly NewAddressInput[],
    ): Customer {
        const errors: DomainError[] = [];
        const name = collect(errors, () => CustomerName.of(nameRaw));
        const email = collect(errors, () => Email.of(emailRaw));
        const phone = collect(errors, () => Phone.of(phoneRaw));

        const addressData: DeliveryAddressData[] = [];
        if (addresses.length === 0) {
            errors.push(
                new DomainError(
                    'customer.address.required',
                    'Ao menos um endereço de entrega é obrigatório.',
                    'addresses',
                ),
            );
        } else {
            for (const input of addresses) {
                const data = collect(errors, () => DeliveryAddressData.of(input));
                if (data) {
                    addressData.push(data);
                }
            }
        }

        if (errors.length > 0) {
            throw new AggregatedDomainError(errors);
        }
        return new Customer({
            id: null,
            name: name as CustomerName,
            email: email as Email,
            phone: phone as Phone,
            status: CustomerStatus.ATIVO,
            addresses: addressData,
            readAddresses: [],
            createdAt: null,
            updatedAt: null,
        });
    }

    static restore(props: RestoreCustomerProps): Customer {
        return new Customer({
            id: CustomerId.of(props.id),
            name: CustomerName.of(props.name),
            email: Email.of(props.email),
            phone: Phone.of(props.phone),
            status: props.status,
            addresses: [],
            readAddresses: [...props.addresses],
            createdAt: props.createdAt,
            updatedAt: props.updatedAt,
        });
    }

    static normalizeProfile(
        nameRaw: string,
        emailRaw: string,
        phoneRaw: string,
    ): { name: string; email: string; phone: string } {
        const errors: DomainError[] = [];
        const name = collect(errors, () => CustomerName.of(nameRaw));
        const email = collect(errors, () => Email.of(emailRaw));
        const phone = collect(errors, () => Phone.of(phoneRaw));
        if (errors.length > 0) {
            throw new AggregatedDomainError(errors);
        }
        return {
            name: (name as CustomerName).value,
            email: (email as Email).value,
            phone: (phone as Phone).value,
        };
    }

    isActive(): boolean {
        return this.status === CustomerStatus.ATIVO;
    }
}

function collect<T>(errors: DomainError[], factory: () => T): T | undefined {
    try {
        return factory();
    } catch (error) {
        if (error instanceof AggregatedDomainError) {
            errors.push(...error.errors);
        } else if (error instanceof DomainError) {
            errors.push(error);
        } else {
            throw error;
        }
        return undefined;
    }
}
