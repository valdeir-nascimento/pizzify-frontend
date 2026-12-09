import {
    ChangeDetectionStrategy,
    Component,
    OnInit,
    computed,
    inject,
    input,
    signal,
} from '@angular/core';
import { Notification, Result } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { AddressView } from '../../application/common/views';
import { NewAddressInput } from '../../domain/delivery-address';
import { CepSuggestion } from '../../domain/cep-suggestion';
import { LookupCepQuery } from '../../application/lookup-cep/lookup-cep.query';
import { LookupCepUseCase } from '../../application/lookup-cep/lookup-cep.use-case';
import { ListAddressesQuery } from '../../application/list-addresses/list-addresses.query';
import { ListAddressesUseCase } from '../../application/list-addresses/list-addresses.use-case';
import { AddAddressCommand } from '../../application/add-address/add-address.command';
import { AddAddressUseCase } from '../../application/add-address/add-address.use-case';
import { UpdateAddressCommand } from '../../application/update-address/update-address.command';
import { UpdateAddressUseCase } from '../../application/update-address/update-address.use-case';
import { RemoveAddressCommand } from '../../application/remove-address/remove-address.command';
import { RemoveAddressUseCase } from '../../application/remove-address/remove-address.use-case';
import { SetDefaultAddressCommand } from '../../application/set-default-address/set-default-address.command';
import { SetDefaultAddressUseCase } from '../../application/set-default-address/set-default-address.use-case';

type ManagerMode = 'list' | 'add' | 'edit';

@Component({
    selector: 'pz-address-manager',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzInput, PzButton],
    templateUrl: './address-manager.html',
    styleUrl: './address-manager.scss',
})
export class AddressManager implements OnInit {
    private readonly listAddresses = inject(ListAddressesUseCase);
    private readonly addAddress = inject(AddAddressUseCase);
    private readonly updateAddress = inject(UpdateAddressUseCase);
    private readonly removeAddress = inject(RemoveAddressUseCase);
    private readonly setDefaultAddress = inject(SetDefaultAddressUseCase);
    private readonly lookupCep = inject(LookupCepUseCase);

    readonly customerId = input.required<string>();

    readonly addresses = signal<readonly AddressView[]>([]);
    readonly loading = signal(false);
    readonly busy = signal(false);
    readonly mode = signal<ManagerMode>('list');
    readonly editingId = signal<string | null>(null);
    readonly notice = signal('');
    readonly generalError = signal('');

    // Campos do subformulário (adicionar/editar).
    readonly street = signal('');
    readonly number = signal('');
    readonly complement = signal('');
    readonly district = signal('');
    readonly city = signal('');
    readonly state = signal('');
    readonly zipCode = signal('');
    readonly streetError = signal('');
    readonly numberError = signal('');
    readonly districtError = signal('');
    readonly cityError = signal('');
    readonly stateError = signal('');
    readonly zipCodeError = signal('');

    readonly cepBusy = signal(false);
    readonly cepNotice = signal('');

    readonly canRemove = computed(() => this.addresses().length > 1);

    ngOnInit(): void {
        void this.load();
    }

    startAdd(): void {
        this.resetForm();
        this.resetFeedback();
        this.editingId.set(null);
        this.mode.set('add');
    }

    startEdit(address: AddressView): void {
        this.street.set(address.street);
        this.number.set(address.number);
        this.complement.set(address.complement ?? '');
        this.district.set(address.district);
        this.city.set(address.city);
        this.state.set(address.state);
        this.zipCode.set(address.zipCode);
        this.resetFieldErrors();
        this.resetFeedback();
        this.editingId.set(address.id);
        this.mode.set('edit');
    }

    cancel(): void {
        this.mode.set('list');
        this.resetForm();
        this.resetFeedback();
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetFieldErrors();
        this.resetFeedback();
        this.busy.set(true);
        if (this.mode() === 'edit') {
            const id = this.editingId();
            if (id) {
                await this.run(() =>
                    this.updateAddress.execute(UpdateAddressCommand.of(this.customerId(), id, this.form())),
                    'Endereço atualizado.',
                );
            }
        } else {
            await this.run(
                () => this.addAddress.execute(AddAddressCommand.of(this.customerId(), this.form())),
                'Endereço adicionado.',
            );
        }
        this.busy.set(false);
    }

    async onRemove(address: AddressView): Promise<void> {
        this.resetFeedback();
        this.busy.set(true);
        await this.run(
            () => this.removeAddress.execute(RemoveAddressCommand.of(this.customerId(), address.id)),
            'Endereço removido.',
        );
        this.busy.set(false);
    }

    async onSetDefault(address: AddressView): Promise<void> {
        this.resetFeedback();
        this.busy.set(true);
        await this.run(
            () => this.setDefaultAddress.execute(SetDefaultAddressCommand.of(this.customerId(), address.id)),
            'Endereço padrão atualizado.',
        );
        this.busy.set(false);
    }

    async onLookupCep(): Promise<void> {
        this.cepNotice.set('');
        this.zipCodeError.set('');
        this.cepBusy.set(true);
        const result = await this.lookupCep.execute(LookupCepQuery.of(this.zipCode()));
        this.cepBusy.set(false);
        if (result.isSuccess()) {
            this.applySuggestion(result.value());
        } else {
            this.applyCepError(result.notification());
        }
    }

    private applySuggestion(suggestion: CepSuggestion): void {
        if (suggestion.street) {
            this.street.set(suggestion.street);
        }
        if (suggestion.district) {
            this.district.set(suggestion.district);
        }
        if (suggestion.city) {
            this.city.set(suggestion.city);
        }
        if (suggestion.state) {
            this.state.set(suggestion.state);
        }
        this.zipCode.set(this.zipCode().replace(/\D/g, ''));
    }

    private applyCepError(notification: Notification): void {
        const error = notification.errors[0];
        const code = error?.code ?? '';
        if (code === 'cep.invalid' || code === 'customer.validation_failed') {
            this.zipCodeError.set(error?.message ?? 'CEP inválido. Informe 8 dígitos.');
            return;
        }
        if (code === 'cep.not_found' || code === 'resource.notFound') {
            this.cepNotice.set('CEP não encontrado.');
            return;
        }
        this.cepNotice.set('Preenchimento automático indisponível. Preencha manualmente.');
    }

    private async load(): Promise<void> {
        this.loading.set(true);
        const result = await this.listAddresses.execute(ListAddressesQuery.of(this.customerId()));
        this.loading.set(false);
        result.fold(
            (addresses) => this.addresses.set(addresses),
            (notification) =>
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível carregar.'),
        );
    }

    private async run(
        action: () => Promise<Result<unknown>>,
        successNotice: string,
    ): Promise<void> {
        const result = await action();
        if (result.isSuccess()) {
            await this.load();
            this.mode.set('list');
            this.resetForm();
            this.notice.set(successNotice);
        } else {
            this.applyErrors(result.notification());
        }
    }

    private form(): NewAddressInput {
        return {
            street: this.street(),
            number: this.number(),
            complement: this.complement(),
            district: this.district(),
            city: this.city(),
            state: this.state(),
            zipCode: this.zipCode(),
        };
    }

    private applyErrors(notification: Notification): void {
        this.streetError.set(notification.byField('street')[0]?.message ?? '');
        this.numberError.set(notification.byField('number')[0]?.message ?? '');
        this.districtError.set(notification.byField('district')[0]?.message ?? '');
        this.cityError.set(notification.byField('city')[0]?.message ?? '');
        this.stateError.set(notification.byField('state')[0]?.message ?? '');
        this.zipCodeError.set(notification.byField('zipCode')[0]?.message ?? '');
        const general = notification.errors.find(
            (e) => e.field === undefined || !e.code.startsWith('address.') || e.code === 'address.not_found',
        );
        if (general) {
            this.generalError.set(general.message);
        }
    }

    private resetForm(): void {
        this.street.set('');
        this.number.set('');
        this.complement.set('');
        this.district.set('');
        this.city.set('');
        this.state.set('');
        this.zipCode.set('');
        this.resetFieldErrors();
    }

    private resetFieldErrors(): void {
        this.streetError.set('');
        this.numberError.set('');
        this.districtError.set('');
        this.cityError.set('');
        this.stateError.set('');
        this.zipCodeError.set('');
    }

    private resetFeedback(): void {
        this.notice.set('');
        this.generalError.set('');
        this.cepNotice.set('');
    }
}
