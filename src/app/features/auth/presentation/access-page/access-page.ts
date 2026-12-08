import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { LoginForm } from '../login-form/login-form';
import { RegisterForm } from '../register-form/register-form';

type AccessTab = 'login' | 'registro';

@Component({
    selector: 'pz-access-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzPanel, LoginForm, RegisterForm],
    templateUrl: './access-page.html',
    styleUrl: './access-page.scss',
})
export class AccessPage {
    readonly tab = signal<AccessTab>('login');

    select(tab: AccessTab): void {
        this.tab.set(tab);
    }
}
