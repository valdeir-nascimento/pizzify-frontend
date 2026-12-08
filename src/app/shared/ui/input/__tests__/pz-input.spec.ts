import { render, screen, fireEvent } from '@testing-library/angular';
import { PzInput } from '../pz-input';

describe('PzInput', () => {
    it('associa rótulo ao controle e mostra a dica', async () => {
        await render(`<pz-input label="Nome" hint="Como aparece no pedido" />`, {
            imports: [PzInput],
        });

        const input = screen.getByLabelText('Nome');
        expect(input).toBeTruthy();
        expect(screen.getByText('Como aparece no pedido')).toBeTruthy();
        expect(input.getAttribute('aria-invalid')).toBeNull();
    });

    it('em erro: aria-invalid, mensagem de alerta e describedby apontando o erro', async () => {
        await render(`<pz-input label="E-mail" error="E-mail inválido." />`, {
            imports: [PzInput],
        });

        const input = screen.getByLabelText('E-mail');
        expect(input.getAttribute('aria-invalid')).toBe('true');

        const alert = screen.getByRole('alert');
        expect(alert.textContent).toContain('E-mail inválido.');
        expect(input.getAttribute('aria-describedby')).toBe(alert.id);
    });

    it('emite o valor digitado via two-way (model)', async () => {
        const view = await render(`<pz-input label="Nome" [(value)]="value" />`, {
            imports: [PzInput],
            componentProperties: { value: '' },
        });

        const input = screen.getByLabelText('Nome') as HTMLInputElement;
        await fireEvent.input(input, { target: { value: 'Pizza' } });

        expect((view.fixture.componentInstance as { value: string }).value).toBe('Pizza');
    });
});
