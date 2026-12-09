import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { LoginForm } from '../login-form/login-form';
import { RegisterForm } from '../register-form/register-form';

type AccessTab = 'login' | 'registro';

@Component({
    selector: 'pz-access-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [LoginForm, RegisterForm],
    templateUrl: './access-page.html',
    styleUrl: './access-page.scss',
})
export class AccessPage {
    readonly tab = signal<AccessTab>('login');

    /** Título de boas-vindas, varia conforme a aba selecionada (espelha o protótipo). */
    readonly heading = computed(() =>
        this.tab() === 'login' ? 'Que bom te ver de novo' : 'Crie sua conta',
    );

    /** Subtítulo explicativo sob o título. */
    readonly subtitle = computed(() =>
        this.tab() === 'login'
            ? 'Entre para pedir, acompanhar entregas ou gerenciar a loja.'
            : 'Leva menos de um minuto. Contas da equipe são criadas pelo administrador.',
    );

    select(tab: AccessTab): void {
        this.tab.set(tab);
    }
}
