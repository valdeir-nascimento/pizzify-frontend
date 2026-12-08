import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { ToastService } from '@shared/ui/toast/toast-service';
import { Notification } from '@core/result';
import { ExampleView } from '../application/common/example-view';
import { CreateExampleCommand } from '../application/create/create-example.command';
import { CreateExampleUseCase } from '../application/create/create-example.use-case';
import { GetExampleQuery } from '../application/get/get-example.query';
import { GetExampleUseCase } from '../application/get/get-example.use-case';
import { ExampleCard } from './example-card';

/**
 * Container (smart) do domínio-exemplo: orquestra os casos de uso via signals
 * (view-model local), traduz `Result`/`Notification` para a tela e reúsa o UI kit.
 * NÃO contém regra de negócio e NÃO chama a infraestrutura diretamente.
 */
@Component({
    selector: 'pz-example-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzButton, PzInput, PzPanel, ExampleCard],
    templateUrl: './example-page.html',
    styleUrl: './example-page.scss',
})
export class ExamplePage {
    private readonly createExample = inject(CreateExampleUseCase);
    private readonly getExample = inject(GetExampleUseCase);
    private readonly toast = inject(ToastService);

    readonly name = signal('');
    readonly saving = signal(false);
    readonly created = signal<ExampleView | null>(null);
    readonly nameError = signal('');
    readonly generalError = signal('');

    async onCreate(event: Event): Promise<void> {
        event.preventDefault();
        this.resetErrors();
        this.saving.set(true);

        const command = CreateExampleCommand.of(crypto.randomUUID(), this.name());
        const result = await this.createExample.execute(command);
        this.saving.set(false);

        result.fold(
            (example) => {
                this.created.set(example);
                this.name.set('');
                this.toast.success('Exemplo criado', example.name);
            },
            (notification) => this.applyErrors(notification),
        );
    }

    /** Demonstra a leitura (consumida por testes/E2E). */
    async load(id: string): Promise<void> {
        const result = await this.getExample.execute(GetExampleQuery.of(id));
        result.fold(
            (example) => this.created.set(example),
            (notification) => this.applyErrors(notification),
        );
    }

    private applyErrors(notification: Notification): void {
        const nameErr = notification.byField('name')[0];
        if (nameErr) {
            this.nameError.set(nameErr.message);
        }
        const general = notification.errors.find((e) => e.field === undefined);
        if (general) {
            this.generalError.set(general.message);
            this.toast.danger('Não foi possível concluir', general.message);
        }
    }

    private resetErrors(): void {
        this.nameError.set('');
        this.generalError.set('');
    }
}
