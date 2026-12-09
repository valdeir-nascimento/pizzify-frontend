import { render } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ConfigStore } from '@core/config/config-store';
import { AddressesGateway } from '@features/customer/application/ports/addresses.gateway';
import { AddressesHttpGateway } from '@features/customer/infrastructure/addresses-http.gateway';
import { ListAddressesUseCase } from '@features/customer/application/list-addresses/list-addresses.use-case';
import { AddAddressUseCase } from '@features/customer/application/add-address/add-address.use-case';
import { UpdateAddressUseCase } from '@features/customer/application/update-address/update-address.use-case';
import { RemoveAddressUseCase } from '@features/customer/application/remove-address/remove-address.use-case';
import { SetDefaultAddressUseCase } from '@features/customer/application/set-default-address/set-default-address.use-case';
import { CepLookupGateway } from '@features/customer/application/ports/cep-lookup.gateway';
import { CepLookupHttpGateway } from '@features/customer/infrastructure/cep-lookup-http.gateway';
import { LookupCepUseCase } from '@features/customer/application/lookup-cep/lookup-cep.use-case';
import { AddressManager } from '@features/customer/presentation/address-manager/address-manager';

export const ADDRESS_BASE = 'http://localhost:8080';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({
        apiBaseUrl: ADDRESS_BASE,
        environmentName: 'test',
        requestTimeoutMs: 1000,
        featureFlags: {},
    });
    return store;
}

/** Monta o `AddressManager` com o gateway HTTP real sobre MSW (sem backend). */
export function renderAddressManager(customerId = 'cus-1') {
    return render(AddressManager, {
        inputs: { customerId },
        providers: [
            provideHttpClient(withFetch()),
            { provide: ConfigStore, useFactory: configuredStore },
            { provide: AddressesGateway, useClass: AddressesHttpGateway },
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
