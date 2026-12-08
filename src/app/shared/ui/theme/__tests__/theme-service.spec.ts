import { TestBed } from '@angular/core/testing';
import { ThemeService } from '../theme-service';

describe('ThemeService', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
        TestBed.configureTestingModule({});
    });

    it('aplica o tema no atributo data-theme e persiste a preferência', () => {
        const theme = TestBed.inject(ThemeService);

        theme.set('dark');

        expect(theme.mode()).toBe('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        expect(localStorage.getItem('pizzify.theme')).toBe('dark');
    });

    it('alterna entre claro e escuro', () => {
        const theme = TestBed.inject(ThemeService);
        theme.set('light');

        theme.toggle();
        expect(theme.mode()).toBe('dark');

        theme.toggle();
        expect(theme.mode()).toBe('light');
    });

    it('restaura a preferência persistida ao iniciar', () => {
        localStorage.setItem('pizzify.theme', 'dark');

        const theme = TestBed.inject(ThemeService);

        expect(theme.mode()).toBe('dark');
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
});
