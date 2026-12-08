import { render, screen, fireEvent } from '@testing-library/angular';
import { PzButton } from '../pz-button';

describe('PzButton', () => {
    it('renderiza o rótulo projetado e a variante padrão (primary)', async () => {
        await render(`<pz-button>Salvar</pz-button>`, { imports: [PzButton] });

        const button = screen.getByRole('button', { name: 'Salvar' });
        expect(button.className).toContain('pz-btn--primary');
        expect(button.className).toContain('pz-btn--md');
    });

    it('aplica variante e tamanho informados', async () => {
        await render(`<pz-button variant="outline" size="sm">Ok</pz-button>`, {
            imports: [PzButton],
        });

        const button = screen.getByRole('button');
        expect(button.className).toContain('pz-btn--outline');
        expect(button.className).toContain('pz-btn--sm');
    });

    it('em carregamento fica desabilitado e com aria-busy', async () => {
        await render(`<pz-button [loading]="true">Enviando</pz-button>`, { imports: [PzButton] });

        const button = screen.getByRole('button') as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        expect(button.getAttribute('aria-busy')).toBe('true');
    });

    it('propaga o clique nativo quando habilitado', async () => {
        const onClick = vi.fn();
        await render(`<pz-button (click)="onClick()">Clique</pz-button>`, {
            imports: [PzButton],
            componentProperties: { onClick },
        });

        await fireEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('desabilitado marca o botão nativo como disabled (o navegador bloqueia o clique)', async () => {
        await render(`<pz-button [disabled]="true">Clique</pz-button>`, { imports: [PzButton] });

        const button = screen.getByRole('button') as HTMLButtonElement;
        expect(button.disabled).toBe(true);
    });
});
