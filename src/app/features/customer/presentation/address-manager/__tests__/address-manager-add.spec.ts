import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    listAddressesOk,
    addAddressOk,
    addAddressInvalid,
    addAddressInactive,
} from '@testing/msw';
import { ADDRESS_BASE as BASE, renderAddressManager as renderManager } from '@testing/render/address-manager.render';

async function openAddForm(): Promise<void> {
    const button = await screen.findByRole('button', { name: 'Adicionar endereço' });
    fireEvent.click(button);
    // O subformulário só é renderizado após a troca de modo (zoneless): aguarda o campo.
    await screen.findByLabelText('Rua');
}

function fillValidAddress(): void {
    fireEvent.input(screen.getByLabelText('Rua'), { target: { value: 'Rua Nova' } });
    fireEvent.input(screen.getByLabelText('Número'), { target: { value: '200' } });
    fireEvent.input(screen.getByLabelText('Bairro'), { target: { value: 'Centro' } });
    fireEvent.input(screen.getByLabelText('Cidade'), { target: { value: 'São Paulo' } });
    fireEvent.input(screen.getByLabelText('UF'), { target: { value: 'SP' } });
    fireEvent.input(screen.getByLabelText('CEP'), { target: { value: '01001000' } });
}

describe('AddressManager — adicionar (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('adiciona um endereço válido e volta à lista com aviso', async () => {
        mswServer.use(
            listAddressesOk(BASE, 'cus-1', [{ id: 'a1', street: 'Rua A', default: true }]),
            addAddressOk(BASE, 'cus-1', { id: 'a2', street: 'Rua Nova' }),
        );
        await renderManager();
        await openAddForm();
        fillValidAddress();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

        await waitFor(() => expect(screen.getByText('Endereço adicionado.')).toBeTruthy());
        expect(screen.getByRole('button', { name: 'Adicionar endereço' })).toBeTruthy();
    });

    it('mapeia erros de validação do backend aos campos (422)', async () => {
        mswServer.use(
            listAddressesOk(BASE, 'cus-1', [{ id: 'a1', street: 'Rua A', default: true }]),
            addAddressInvalid(BASE, 'cus-1'),
        );
        await renderManager();
        await openAddForm();
        fillValidAddress();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

        await waitFor(() => expect(screen.getByText('UF inválida.')).toBeTruthy());
        expect(screen.getByText('CEP é obrigatório.')).toBeTruthy();
    });

    it('mostra mensagem quando o cliente está inativo (409)', async () => {
        mswServer.use(
            listAddressesOk(BASE, 'cus-1', [{ id: 'a1', street: 'Rua A', default: true }]),
            addAddressInactive(BASE, 'cus-1'),
        );
        await renderManager();
        await openAddForm();
        fillValidAddress();
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

        await waitFor(() => expect(screen.getByText('Cliente inativo.')).toBeTruthy());
    });
});
