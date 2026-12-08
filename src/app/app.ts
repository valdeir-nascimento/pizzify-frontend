import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from '@shared/ui/theme/theme-service';

/**
 * Raiz da aplicação (shell). Mantém o `router-outlet`; o cromo visual (cabeçalho,
 * navegação, toasts, loading) vive nos layouts por superfície. Injeta o `ThemeService`
 * para aplicar o tema (claro/escuro) já no bootstrap.
 */
@Component({
    selector: 'app-root',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet],
    templateUrl: './app.html',
    styleUrl: './app.scss',
})
export class App {
    // Instancia o tema no bootstrap (aplica data-theme antes de carregar a 1ª superfície).
    private readonly theme = inject(ThemeService);
}
