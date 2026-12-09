import { AggregatedDomainError, DomainError } from './domain-error';

export interface NewAddressInput {
    readonly street: string;
    readonly number: string;
    readonly complement?: string;
    readonly district: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
}

export interface DeliveryAddress {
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

export class DeliveryAddressData {
    private static readonly UF = /^[A-Za-z]{2}$/;

    private constructor(
        readonly street: string,
        readonly number: string,
        readonly complement: string | null,
        readonly district: string,
        readonly city: string,
        readonly state: string,
        readonly zipCode: string,
    ) {}

    static of(input: NewAddressInput): DeliveryAddressData {
        const errors: DomainError[] = [];
        const req = (value: string, code: string, message: string, field: string): string => {
            const v = (value ?? '').trim();
            if (v.length === 0) {
                errors.push(new DomainError(code, message, field));
            }
            return v;
        };

        const street = req(input.street, 'address.street.required', 'Rua é obrigatória.', 'street');
        const number = req(input.number, 'address.number.required', 'Número é obrigatório.', 'number');
        const district = req(input.district, 'address.district.required', 'Bairro é obrigatório.', 'district');
        const city = req(input.city, 'address.city.required', 'Cidade é obrigatória.', 'city');
        const stateRaw = (input.state ?? '').trim();
        const zipRaw = (input.zipCode ?? '').trim();

        if (stateRaw.length === 0) {
            errors.push(new DomainError('address.state.required', 'UF é obrigatória.', 'state'));
        } else if (!DeliveryAddressData.UF.test(stateRaw)) {
            errors.push(new DomainError('address.state.invalid', 'UF inválida.', 'state'));
        }
        if (zipRaw.length === 0) {
            errors.push(new DomainError('address.zipcode.required', 'CEP é obrigatório.', 'zipCode'));
        } else if (zipRaw.replace(/\D/g, '').length !== 8) {
            errors.push(new DomainError('address.zipcode.invalid', 'CEP inválido.', 'zipCode'));
        }

        if (errors.length > 0) {
            throw new AggregatedDomainError(errors);
        }
        const complement = (input.complement ?? '').trim();
        return new DeliveryAddressData(
            street,
            number,
            complement.length > 0 ? complement : null,
            district,
            city,
            stateRaw.toUpperCase(),
            zipRaw,
        );
    }
}
