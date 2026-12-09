import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import {
    mswServer,
    getCustomerOk,
    getCustomerNotFound,
    deactivateCustomerOk,
    deactivateCustomerAlreadyInactive,
    listAddressesOk,
} from '@testing/msw';
import { CustomersGateway } from '../../../application/ports/customers.gateway';
import { CustomersHttpGateway } from '../../../infrastructure/customers-http.gateway';
import { AddressesGateway } from '../../../application/ports/addresses.gateway';
import { AddressesHttpGateway } from '../../../infrastructure/addresses-http.gateway';
import { GetCustomerUseCase } from '../../../application/get-customer/get-customer.use-case';
import { DeactivateCustomerUseCase } from '../../../application/deactivate-customer/deactivate-customer.use-case';
import { ListAddressesUseCase } from '../../../application/list-addresses/list-addresses.use-case';
import { AddAddressUseCase } from '../../../application/add-address/add-address.use-case';
import { UpdateAddressUseCase } from '../../../application/update-address/update-address.use-case';
import { RemoveAddressUseCase } from '../../../application/remove-address/remove-address.use-case';
import { SetDefaultAddressUseCase } from '../../../application/set-default-address/set-default-address.use-case';
import { CepLookupGateway } from '../../../application/ports/cep-lookup.gateway';
import { CepLookupHttpGateway } from '../../../infrastructure/cep-lookup-http.gateway';
import { LookupCepUseCase } from '../../../application/lookup-cep/lookup-cep.use-case';
import { CustomerDetail } from '../customer-detail';

const BASE = 'http://localhost:8080';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({ apiBaseUrl: BASE, environmentName: 'test', requestTimeoutMs: 1000, featureFlags: {} });
    return store;
}

function renderDetail(id: string) {
    return render(CustomerDetail, {
        inputs: { id },
        providers: [
            provideHttpClient(withFetch()),
            provideRouter([]),
            { provide: ConfigStore, useFactory: configuredStore },
            { provide: CustomersGateway, useClass: CustomersHttpGateway },
            { provide: AddressesGateway, useClass: AddressesHttpGateway },
            GetCustomerUseCase,
            DeactivateCustomerUseCase,
            ListAddressesUseCase,
            AddAddressUseCase,
            UpdateAddressUseCase,
            RemoveAddressUseCase,
            SetDefaultAddressUseCase,
            { provide: CepLookupGateway, useClass: CepLookupHttpGateway },
            LookupCepUseCase,
        ],
    });
}

describe('CustomerDetail (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('exibe os dados do cliente', async () => {
        mswServer.use(
            getCustomerOk(BASE, 'c1', { name: 'Maria Silva', email: 'maria@exemplo.com' }),
            listAddressesOk(BASE, 'c1', []),
        );

        await renderDetail('c1');

        await waitFor(() => expect(screen.getByText('maria@exemplo.com')).toBeTruthy());
    });

    it('informa quando o cliente não é encontrado', async () => {
        mswServer.use(getCustomerNotFound(BASE, 'c404'));

        await renderDetail('c404');

        await waitFor(() => expect(screen.getByText('Cliente não encontrado.')).toBeTruthy());
    });

    it('desativa e reflete o status INATIVO', async () => {
        mswServer.use(getCustomerOk(BASE, 'c1', { status: 'ACTIVE' }), listAddressesOk(BASE, 'c1', []));
        await renderDetail('c1');
        await waitFor(() => expect(screen.getByRole('button', { name: 'Desativar' })).toBeTruthy());

        // Após a desativação (204), o relê devolve o cliente INATIVO.
        mswServer.use(
            deactivateCustomerOk(BASE, 'c1'),
            getCustomerOk(BASE, 'c1', { status: 'INACTIVE' }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Desativar' }));

        await waitFor(() => expect(screen.getByText('INATIVO')).toBeTruthy());
    });

    it('avisa ao tentar desativar um cliente já inativo', async () => {
        mswServer.use(getCustomerOk(BASE, 'c1', { status: 'ACTIVE' }), listAddressesOk(BASE, 'c1', []));
        await renderDetail('c1');
        await waitFor(() => expect(screen.getByRole('button', { name: 'Desativar' })).toBeTruthy());

        mswServer.use(deactivateCustomerAlreadyInactive(BASE, 'c1'));
        fireEvent.click(screen.getByRole('button', { name: 'Desativar' }));

        await waitFor(() => expect(screen.getByText('Cliente já está inativo.')).toBeTruthy());
    });
});
