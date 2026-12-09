import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    listAddressesOk,
    lookupCepOk,
    lookupCepCityOnly,
    lookupCepNotFound,
    lookupCepUnavailable,
} from '@testing/msw';
import { ADDRESS_BASE as BASE, renderAddressManager as renderManager } from '@testing/render/address-manager.render';

async function openAddForm(): Promise<void> {
    fireEvent.click(await screen.findByRole('button', { name: 'Adicionar endereço' }));
    await screen.findByLabelText('Rua');
}

function input(label: string): HTMLInputElement {
    return screen.getByLabelText(label) as HTMLInputElement;
}

function typeCep(value: string): void {
    fireEvent.input(input('CEP'), { target: { value } });
}

function clickLookup(): void {
    fireEvent.click(screen.getByRole('button', { name: 'Buscar CEP' }));
}

describe('AddressManager — autopreenchimento por CEP (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    beforeEach(() => {
        mswServer.use(listAddressesOk(BASE, 'cus-1', [{ id: 'a1', street: 'Rua A', default: true }]));
    });

    // US1 — preencher a partir do CEP
    it('preenche logradouro, bairro, cidade e UF; deixa número e complemento vazios', async () => {
        mswServer.use(
            lookupCepOk(BASE, { street: 'Praça da Sé', district: 'Sé', city: 'São Paulo', state: 'SP' }),
        );
        await renderManager();
        await openAddForm();
        typeCep('01001-000');
        clickLookup();

        await waitFor(() => expect(input('Rua').value).toBe('Praça da Sé'));
        expect(input('Bairro').value).toBe('Sé');
        expect(input('Cidade').value).toBe('São Paulo');
        expect(input('UF').value).toBe('SP');
        expect(input('Número').value).toBe('');
        expect(input('Complemento').value).toBe('');
    });

    // US1 — CEP geral de cidade
    it('CEP geral preenche cidade/UF e deixa logradouro/bairro em branco', async () => {
        mswServer.use(lookupCepCityOnly(BASE));
        await renderManager();
        await openAddForm();
        typeCep('01000000');
        clickLookup();

        await waitFor(() => expect(input('Cidade').value).toBe('São Paulo'));
        expect(input('UF').value).toBe('SP');
        expect(input('Rua').value).toBe('');
        expect(input('Bairro').value).toBe('');
    });

    // US2 — formato inválido barrado localmente, sem requisição
    it('CEP inválido mostra mensagem no campo e não consulta o backend', async () => {
        let cepRequests = 0;
        const listener = ({ request }: { request: Request }): void => {
            if (new URL(request.url).pathname.includes('/cep/')) {
                cepRequests += 1;
            }
        };
        mswServer.events.on('request:start', listener);
        await renderManager();
        await openAddForm();
        typeCep('123');
        clickLookup();

        await waitFor(() => expect(screen.getByText('CEP inválido. Informe 8 dígitos.')).toBeTruthy());
        expect(cepRequests).toBe(0);
        mswServer.events.removeListener('request:start', listener);
    });

    // US2 — CEP não encontrado
    it('CEP não encontrado mostra aviso e mantém o formulário editável', async () => {
        mswServer.use(lookupCepNotFound(BASE));
        await renderManager();
        await openAddForm();
        typeCep('99999999');
        clickLookup();

        await waitFor(() => expect(screen.getByText('CEP não encontrado.')).toBeTruthy());
        expect(input('Rua')).toBeTruthy();
    });

    // US3 — fonte indisponível
    it('fonte indisponível mostra aviso e preserva os campos já digitados', async () => {
        mswServer.use(lookupCepUnavailable(BASE));
        await renderManager();
        await openAddForm();
        fireEvent.input(input('Número'), { target: { value: '200' } });
        typeCep('01001000');
        clickLookup();

        await waitFor(() =>
            expect(
                screen.getByText('Preenchimento automático indisponível. Preencha manualmente.'),
            ).toBeTruthy(),
        );
        expect(input('Número').value).toBe('200');
    });
});
