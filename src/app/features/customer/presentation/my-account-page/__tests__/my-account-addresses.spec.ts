import { render, screen, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Role } from '@core/auth/role';
import { ConfigStore } from '@core/config/config-store';
import { mswServer, getCustomerOk, listAddressesOk } from '@testing/msw';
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

describe('MyAccountPage — endereços no modo ver (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());
    beforeEach(() => localStorage.clear());

    it('cliente com vínculo vê o gerenciador dos próprios endereços', async () => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({
                token: 't',
                principal: { subject: SUBJECT, roles: [Role.CLIENTE], displayName: 'cliente' },
            }),
        );
        localStorage.setItem('pizzify.customer-link', JSON.stringify({ [SUBJECT]: 'c-self' }));
        mswServer.use(
            getCustomerOk(BASE, 'c-self', { name: 'Cliente Fulano', email: SUBJECT }),
            listAddressesOk(BASE, 'c-self', [{ id: 'a1', street: 'Rua Minha', default: true }]),
        );
        await renderPage();

        await waitFor(() => expect(screen.getByRole('heading', { name: 'Minha conta' })).toBeTruthy());
        await waitFor(() =>
            expect(screen.getByRole('heading', { name: 'Endereços de entrega' })).toBeTruthy(),
        );
        expect(await screen.findByText(/Rua Minha/)).toBeTruthy();
    });
});
