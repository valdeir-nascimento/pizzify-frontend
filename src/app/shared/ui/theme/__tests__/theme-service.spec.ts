import { TestBed } from '@angular/core/testing';
import { ThemeService } from '../theme-service';

describe('ThemeService (somente tema claro)', () => {
    beforeEach(() => {
        document.documentElement.removeAttribute('data-theme');
        TestBed.configureTestingModule({});
    });

    it('aplica o tema claro no atributo data-theme ao iniciar', () => {
        const theme = TestBed.inject(ThemeService);

        expect(theme.mode()).toBe('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    it('permanece em claro mesmo ao alternar/definir', () => {
        const theme = TestBed.inject(ThemeService);

        theme.toggle();
        expect(theme.mode()).toBe('light');

        theme.set();
        expect(theme.mode()).toBe('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });
});
