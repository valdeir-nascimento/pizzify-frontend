import { CustomerName } from '../customer-name';
import { Email } from '../email';
import { Phone } from '../phone';
import { DeliveryAddressData, NewAddressInput } from '../delivery-address';
import { Customer } from '../customer';
import { CustomerStatus } from '../customer-status';
import { AggregatedDomainError, DomainError } from '../domain-error';

const VALID_ADDRESS: NewAddressInput = {
    street: 'Rua A',
    number: '100',
    district: 'Centro',
    city: 'São Paulo',
    state: 'sp',
    zipCode: '01001000',
};

/** Captura o erro lançado por `fn` (ou null se não lançar) e extrai os códigos acumulados. */
function thrownCodes(fn: () => unknown): string[] {
    try {
        fn();
        return [];
    } catch (error) {
        return error instanceof AggregatedDomainError ? error.errors.map((e) => e.code) : [];
    }
}

describe('VOs do cliente', () => {
    it('CustomerName aceita 2–150 e recusa vazio/curto', () => {
        expect(CustomerName.of('Ana').value).toBe('Ana');
        expect(() => CustomerName.of('')).toThrow(DomainError);
        expect(() => CustomerName.of('A')).toThrow(/entre 2 e 150/);
    });

    it('Email normaliza (trim+minúsculo) e valida o formato', () => {
        expect(Email.of('  MARIA@Exemplo.COM ').value).toBe('maria@exemplo.com');
        expect(() => Email.of('invalido')).toThrow(/E-mail inválido/);
        expect(() => Email.of('')).toThrow(/obrigatório/);
    });

    it('Phone exige 10–13 dígitos', () => {
        expect(Phone.of('(11) 99999-8888').value).toBe('(11) 99999-8888');
        expect(() => Phone.of('123')).toThrow(/Telefone inválido/);
        expect(() => Phone.of('')).toThrow(/obrigatório/);
    });

    it('DeliveryAddressData normaliza UF e valida campos essenciais', () => {
        const ok = DeliveryAddressData.of(VALID_ADDRESS);
        expect(ok.state).toBe('SP');
        expect(ok.complement).toBeNull();

        const codes = thrownCodes(() =>
            DeliveryAddressData.of({ ...VALID_ADDRESS, street: '', zipCode: '123', state: 'XYZ' }),
        );
        expect(codes).toContain('address.street.required');
        expect(codes).toContain('address.zipcode.invalid');
        expect(codes).toContain('address.state.invalid');
    });
});

describe('Customer.create', () => {
    it('cria um cliente ATIVO quando tudo é válido e há ≥ 1 endereço', () => {
        const customer = Customer.create('Maria Silva', 'maria@exemplo.com', '11999998888', [VALID_ADDRESS]);
        expect(customer.status).toBe(CustomerStatus.ATIVO);
        expect(customer.addresses.length).toBe(1);
        expect(customer.id).toBeNull();
    });

    it('acumula erros de nome/e-mail/telefone e exige ≥ 1 endereço', () => {
        const codes = thrownCodes(() => Customer.create('A', 'invalido', '123', []));
        expect(codes).toContain('customer.name.length');
        expect(codes).toContain('customer.email.invalid');
        expect(codes).toContain('customer.phone.invalid');
        expect(codes).toContain('customer.address.required');
    });
});

describe('Customer.normalizeProfile', () => {
    it('devolve os valores normalizados quando válido', () => {
        const profile = Customer.normalizeProfile('  Ana ', ' ANA@X.COM ', '1133334444');
        expect(profile).toEqual({ name: 'Ana', email: 'ana@x.com', phone: '1133334444' });
    });

    it('acumula erros sem endereços', () => {
        const codes = thrownCodes(() => Customer.normalizeProfile('', 'x', '1'));
        expect(codes).toContain('customer.name.required');
        expect(codes).toContain('customer.email.invalid');
        expect(codes).toContain('customer.phone.invalid');
    });
});
