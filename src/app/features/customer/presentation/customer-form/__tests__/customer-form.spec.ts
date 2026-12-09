import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { TestBed } from '@angular/core/testing';
import {
    mswServer,
    createCustomerOk,
    createCustomerDuplicate,
    getCustomerOk,
    updateCustomerOk,
} from '@testing/msw';
import { aCustomerResponseBody } from '@testing/builders/customer.builder';
import { CustomersGateway } from '../../../application/ports/customers.gateway';
import { CustomersHttpGateway } from '../../../infrastructure/customers-http.gateway';
import { CreateCustomerUseCase } from '../../../application/create-customer/create-customer.use-case';
import { GetCustomerUseCase } from '../../../application/get-customer/get-customer.use-case';
import { UpdateCustomerUseCase } from '../../../application/update-customer/update-customer.use-case';
import { CustomerForm } from '../customer-form';

const BASE = 'http://localhost:8080';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({ apiBaseUrl: BASE, environmentName: 'test', requestTimeoutMs: 1000, featureFlags: {} });
    return store;
}

function renderForm(id?: string) {
    return render(CustomerForm, {
        inputs: id ? { id } : {},
        providers: [
            provideHttpClient(withFetch()),
            provideRouter([]),
            { provide: ConfigStore, useFactory: configuredStore },
            { provide: CustomersGateway, useClass: CustomersHttpGateway },
            CreateCustomerUseCase,
            GetCustomerUseCase,
            UpdateCustomerUseCase,
        ],
    });
}

function fillProfile(name: string, email: string, phone: string): void {
    fireEvent.input(screen.getByLabelText('Nome'), { target: { value: name } });
    fireEvent.input(screen.getByLabelText('E-mail'), { target: { value: email } });
    fireEvent.input(screen.getByLabelText('Telefone'), { target: { value: phone } });
}

function fillAddress(): void {
    fireEvent.input(screen.getByLabelText('Rua'), { target: { value: 'Rua A' } });
    fireEvent.input(screen.getByLabelText('Número'), { target: { value: '100' } });
    fireEvent.input(screen.getByLabelText('Bairro'), { target: { value: 'Centro' } });
    fireEvent.input(screen.getByLabelText('Cidade'), { target: { value: 'São Paulo' } });
    fireEvent.input(screen.getByLabelText('UF'), { target: { value: 'SP' } });
    fireEvent.input(screen.getByLabelText('CEP'), { target: { value: '01001000' } });
}

describe('CustomerForm — criar (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('cadastra com dados válidos e navega para a lista', async () => {
        mswServer.use(createCustomerOk(BASE, aCustomerResponseBody()));
        await renderForm();
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

        fillProfile('Maria Silva', 'maria@exemplo.com', '11999998888');
        fillAddress();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(['/admin/clientes']));
    });

    it('sinaliza e-mail duplicado (409) sem navegar', async () => {
        mswServer.use(createCustomerDuplicate(BASE));
        await renderForm();

        fillProfile('Maria Silva', 'existente@exemplo.com', '11999998888');
        fillAddress();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await waitFor(() => expect(screen.getByText('E-mail já em uso.')).toBeTruthy());
    });

    it('barra nome inválido antes da rede', async () => {
        // Sem handler: qualquer requisição faria o MSW falhar (onUnhandledRequest: 'error').
        await renderForm();

        fillProfile('A', 'maria@exemplo.com', '11999998888');
        fillAddress();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await waitFor(() =>
            expect(screen.getByLabelText('Nome').getAttribute('aria-invalid')).toBe('true'),
        );
    });

    it('exige ao menos um endereço válido (campos vazios)', async () => {
        await renderForm();

        fillProfile('Maria Silva', 'maria@exemplo.com', '11999998888');
        // endereço deixado em branco
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

        await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
    });
});

describe('CustomerForm — editar (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('carrega o cliente, não mostra endereço e salva as alterações', async () => {
        mswServer.use(getCustomerOk(BASE, 'c1', { name: 'Maria Silva', email: 'maria@exemplo.com' }));
        await renderForm('c1');
        await waitFor(() => expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Maria Silva'));

        // Modo editar não oferece o subformulário de endereço.
        expect(screen.queryByLabelText('Rua')).toBeNull();

        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
        mswServer.use(updateCustomerOk(BASE, 'c1', { name: 'Maria S. Silva' }));
        fireEvent.input(screen.getByLabelText('Nome'), { target: { value: 'Maria S. Silva' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(['/admin/clientes']));
    });
});
