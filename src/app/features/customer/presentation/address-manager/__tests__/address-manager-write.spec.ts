import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    listAddressesOk,
    updateAddressOk,
    removeAddressLastRemaining,
    setDefaultAddressOk,
} from '@testing/msw';
import { ADDRESS_BASE as BASE, renderAddressManager as renderManager } from '@testing/render/address-manager.render';

describe('AddressManager — editar/remover/padrão (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('edita um endereço preservando o id e avisa', async () => {
        mswServer.use(
            listAddressesOk(BASE, 'cus-1', [{ id: 'a1', street: 'Rua A', default: true }]),
            updateAddressOk(BASE, 'cus-1', 'a1', { street: 'Rua Alterada' }),
        );
        await renderManager();
        await waitFor(() => expect(screen.getByRole('button', { name: 'Editar' })).toBeTruthy());

        fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
        await waitFor(() => expect((screen.getByLabelText('Rua') as HTMLInputElement).value).toBe('Rua A'));
        fireEvent.input(screen.getByLabelText('Rua'), { target: { value: 'Rua Alterada' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

        await waitFor(() => expect(screen.getByText('Endereço atualizado.')).toBeTruthy());
    });

    it('desabilita remover quando há um único endereço', async () => {
        mswServer.use(listAddressesOk(BASE, 'cus-1', [{ id: 'a1', street: 'Rua A', default: true }]));
        await renderManager();

        await waitFor(() => expect(screen.getByRole('button', { name: 'Remover' })).toBeTruthy());
        expect((screen.getByRole('button', { name: 'Remover' }) as HTMLButtonElement).disabled).toBe(true);
    });

    it('sinaliza a recusa do último endereço (409) ao remover', async () => {
        mswServer.use(
            listAddressesOk(BASE, 'cus-1', [
                { id: 'a1', street: 'Rua A', default: true },
                { id: 'a2', street: 'Rua B', default: false },
            ]),
            removeAddressLastRemaining(BASE, 'cus-1', 'a2'),
        );
        await renderManager();
        await waitFor(() => expect(screen.getAllByRole('button', { name: 'Remover' })).toHaveLength(2));

        fireEvent.click(screen.getAllByRole('button', { name: 'Remover' })[1]);

        await waitFor(() =>
            expect(screen.getByText('Não é possível remover o último endereço.')).toBeTruthy(),
        );
    });

    it('define um endereço como padrão e avisa', async () => {
        mswServer.use(
            listAddressesOk(BASE, 'cus-1', [
                { id: 'a1', street: 'Rua A', default: true },
                { id: 'a2', street: 'Rua B', default: false },
            ]),
            setDefaultAddressOk(BASE, 'cus-1', 'a2', { street: 'Rua B' }),
        );
        await renderManager();
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'Definir como padrão' })).toBeTruthy(),
        );

        fireEvent.click(screen.getByRole('button', { name: 'Definir como padrão' }));

        await waitFor(() => expect(screen.getByText('Endereço padrão atualizado.')).toBeTruthy());
    });
});
