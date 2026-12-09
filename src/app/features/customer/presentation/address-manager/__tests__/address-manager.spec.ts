import { screen, waitFor } from '@testing-library/angular';
import { mswServer, listAddressesOk } from '@testing/msw';
import { ADDRESS_BASE as BASE, renderAddressManager as renderManager } from '@testing/render/address-manager.render';

describe('AddressManager — listagem (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('lista os endereços destacando o padrão', async () => {
        mswServer.use(
            listAddressesOk(BASE, 'cus-1', [
                { id: 'a1', street: 'Rua A', default: true },
                { id: 'a2', street: 'Rua B', default: false },
            ]),
        );
        await renderManager();

        await waitFor(() => expect(screen.getByText(/Rua A/)).toBeTruthy());
        expect(screen.getByText(/Rua B/)).toBeTruthy();
        expect(screen.getByText('(padrão)')).toBeTruthy();
    });

    it('mostra estado vazio sem erro', async () => {
        mswServer.use(listAddressesOk(BASE, 'cus-1', []));
        await renderManager();

        await waitFor(() => expect(screen.getByText('Nenhum endereço cadastrado.')).toBeTruthy());
    });
});
