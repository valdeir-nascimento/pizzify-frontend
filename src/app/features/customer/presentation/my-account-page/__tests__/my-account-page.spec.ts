import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Role } from '@core/auth/role';
import { ConfigStore } from '@core/config/config-store';
import {
    mswServer,
    createCustomerOk,
    getCustomerOk,
    getCustomerNotFound,
    updateCustomerOk,
    listAddressesOk,
} from '@testing/msw';
import { CustomersGateway } from '../../../application/ports/customers.gateway';
import { CustomersHttpGateway } from '../../../infrastructure/customers-http.gateway';
import { AddressesGateway } from '../../../application/ports/addresses.gateway';
import { AddressesHttpGateway } from '../../../infrastructure/addresses-http.gateway';
import { CreateCustomerUseCase } from '../../../application/create-customer/create-customer.use-case';
import { GetCustomerUseCase } from '../../../application/get-customer/get-customer.use-case';
import { UpdateCustomerUseCase } from '../../../application/update-customer/update-customer.use-case';
import { ListAddressesUseCase } from '../../../application/list-addresses/list-addresses.use-case';
import { AddAddressUseCase } from '../../../application/add-address/add-address.use-case';
import { UpdateAddressUseCase } from '../../../application/update-address/update-address.use-case';
import { RemoveAddressUseCase } from '../../../application/remove-address/remove-address.use-case';
import { SetDefaultAddressUseCase } from '../../../application/set-default-address/set-default-address.use-case';
import { CepLookupGateway } from '../../../application/ports/cep-lookup.gateway';
import { CepLookupHttpGateway } from '../../../infrastructure/cep-lookup-http.gateway';
import { LookupCepUseCase } from '../../../application/lookup-cep/lookup-cep.use-case';
import { CustomerLinkStore } from '@core/auth/customer-link-store';
import { MyAccountPage } from '../my-account-page';

const BASE = 'http://localhost:8080';
const SUBJECT = 'cliente@x.com';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({ apiBaseUrl: BASE, environmentName: 'test', requestTimeoutMs: 1000, featureFlags: {} });
    return store;
}

/** Semeia a sessão no localStorage para o SessionStore (providedIn root) restaurar ao subir. */
function seedSession(): void {
    localStorage.setItem(
        'pizzify.session',
        JSON.stringify({
            token: 't',
            principal: { subject: SUBJECT, roles: [Role.CLIENTE], displayName: 'cliente' },
        }),
    );
}

function seedLink(customerId: string): void {
    localStorage.setItem('pizzify.customer-link', JSON.stringify({ [SUBJECT]: customerId }));
}

function readLink(): string | null {
    const raw = localStorage.getItem('pizzify.customer-link');
    return raw ? (JSON.parse(raw) as Record<string, string>)[SUBJECT] ?? null : null;
}

function renderPage() {
    return render(MyAccountPage, {
        providers: [
            provideHttpClient(withFetch()),
            provideRouter([]),
            { provide: ConfigStore, useFactory: configuredStore },
            { provide: CustomersGateway, useClass: CustomersHttpGateway },
            { provide: AddressesGateway, useClass: AddressesHttpGateway },
            CreateCustomerUseCase,
            GetCustomerUseCase,
            UpdateCustomerUseCase,
            ListAddressesUseCase,
            AddAddressUseCase,
            UpdateAddressUseCase,
            RemoveAddressUseCase,
            SetDefaultAddressUseCase,
            { provide: CepLookupGateway, useClass: CepLookupHttpGateway },
            LookupCepUseCase,
            CustomerLinkStore,
        ],
    });
}

describe('MyAccountPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());

    beforeEach(() => localStorage.clear());

    it('sem vínculo: oferece criação com e-mail pré-preenchido, cria e vincula', async () => {
        seedSession();
        mswServer.use(
            createCustomerOk(BASE, { id: 'c-new', email: SUBJECT }),
            listAddressesOk(BASE, 'c-new', []),
        );
        await renderPage();

        await waitFor(() => expect(screen.getByRole('heading', { name: 'Complete seu cadastro' })).toBeTruthy());
        expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(SUBJECT);

        fireEvent.input(screen.getByLabelText('Nome'), { target: { value: 'Maria Silva' } });
        fireEvent.input(screen.getByLabelText('Telefone'), { target: { value: '11999998888' } });
        fireEvent.input(screen.getByLabelText('Rua'), { target: { value: 'Rua A' } });
        fireEvent.input(screen.getByLabelText('Número'), { target: { value: '100' } });
        fireEvent.input(screen.getByLabelText('Bairro'), { target: { value: 'Centro' } });
        fireEvent.input(screen.getByLabelText('Cidade'), { target: { value: 'São Paulo' } });
        fireEvent.input(screen.getByLabelText('UF'), { target: { value: 'SP' } });
        fireEvent.input(screen.getByLabelText('CEP'), { target: { value: '01001000' } });
        fireEvent.click(screen.getByRole('button', { name: 'Criar cadastro' }));

        await waitFor(() => expect(screen.getByText('Cadastro criado.')).toBeTruthy());
        expect(screen.getByRole('heading', { name: 'Minha conta' })).toBeTruthy();
        expect(readLink()).toBe('c-new');
    });

    it('com vínculo: mostra o cadastro e salva alterações', async () => {
        seedSession();
        seedLink('c1');
        mswServer.use(
            getCustomerOk(BASE, 'c1', { name: 'Maria Silva', email: SUBJECT }),
            listAddressesOk(BASE, 'c1', []),
        );
        await renderPage();

        await waitFor(() => expect(screen.getByRole('heading', { name: 'Minha conta' })).toBeTruthy());
        expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Maria Silva');
        // Em modo "ver" não há subformulário de endereço de criação.
        expect(screen.queryByLabelText('Rua')).toBeNull();

        mswServer.use(updateCustomerOk(BASE, 'c1', { name: 'Maria S. Silva', email: SUBJECT }));
        fireEvent.input(screen.getByLabelText('Nome'), { target: { value: 'Maria S. Silva' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

        await waitFor(() => expect(screen.getByText('Dados atualizados.')).toBeTruthy());
    });

    it('vínculo órfão (404): limpa o vínculo e reoferece a criação', async () => {
        seedSession();
        seedLink('gone');
        mswServer.use(getCustomerNotFound(BASE, 'gone'));
        await renderPage();

        await waitFor(() => expect(screen.getByRole('heading', { name: 'Complete seu cadastro' })).toBeTruthy());
        expect(readLink()).toBeNull();
    });
});
