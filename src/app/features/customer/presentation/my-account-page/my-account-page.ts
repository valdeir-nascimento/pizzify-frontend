import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { SessionStore } from '@core/auth/session-store';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { AddressManager } from '../address-manager/address-manager';
import { CustomerView } from '../../application/common/views';
import { NewAddressInput } from '../../domain/delivery-address';
import { CreateCustomerCommand } from '../../application/create-customer/create-customer.command';
import { CreateCustomerUseCase } from '../../application/create-customer/create-customer.use-case';
import { GetCustomerQuery } from '../../application/get-customer/get-customer.query';
import { GetCustomerUseCase } from '../../application/get-customer/get-customer.use-case';
import { UpdateCustomerCommand } from '../../application/update-customer/update-customer.command';
import { UpdateCustomerUseCase } from '../../application/update-customer/update-customer.use-case';
import { CustomerLinkStore } from '@core/auth/customer-link-store';

type AccountMode = 'loading' | 'create' | 'view';

@Component({
    selector: 'pz-my-account-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzInput, PzButton, PzPanel, AddressManager],
    templateUrl: './my-account-page.html',
    styleUrl: './my-account-page.scss',
})
export class MyAccountPage implements OnInit {
    private readonly createCustomer = inject(CreateCustomerUseCase);
    private readonly getCustomer = inject(GetCustomerUseCase);
    private readonly updateCustomer = inject(UpdateCustomerUseCase);
    private readonly link = inject(CustomerLinkStore);
    private readonly session = inject(SessionStore);

    readonly mode = signal<AccountMode>('loading');
    readonly customer = signal<CustomerView | null>(null);

    readonly name = signal('');
    readonly email = signal('');
    readonly phone = signal('');
    readonly nameError = signal('');
    readonly emailError = signal('');
    readonly phoneError = signal('');

    // Endereço mínimo (somente na criação).
    readonly street = signal('');
    readonly number = signal('');
    readonly complement = signal('');
    readonly district = signal('');
    readonly city = signal('');
    readonly state = signal('');
    readonly zipCode = signal('');
    readonly addressError = signal('');

    readonly submitting = signal(false);
    readonly generalError = signal('');
    readonly notice = signal('');

    ngOnInit(): void {
        void this.resolve();
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetErrors();
        this.submitting.set(true);

        if (this.mode() === 'create') {
            await this.submitCreate();
        } else {
            await this.submitUpdate();
        }
        this.submitting.set(false);
    }

    private async resolve(): Promise<void> {
        const id = this.link.currentCustomerId();
        if (id === null) {
            this.startCreate();
            return;
        }
        const result = await this.getCustomer.execute(GetCustomerQuery.of(id));
        result.fold(
            (customer) => this.showView(customer),
            () => {
                // Vínculo órfão (cadastro removido): limpa e reoferece a criação.
                this.link.clear();
                this.startCreate();
            },
        );
    }

    private async submitCreate(): Promise<void> {
        const command = CreateCustomerCommand.of(this.name(), this.email(), this.phone(), [
            this.address(),
        ]);
        const result = await this.createCustomer.execute(command);
        result.fold((customer) => {
            this.link.link(customer.id);
            this.showView(customer);
            this.notice.set('Cadastro criado.');
        }, (notification) => this.applyErrors(notification));
    }

    private async submitUpdate(): Promise<void> {
        const current = this.customer();
        if (!current) {
            return;
        }
        const command = UpdateCustomerCommand.of(current.id, this.name(), this.email(), this.phone());
        const result = await this.updateCustomer.execute(command);
        result.fold((customer) => {
            this.showView(customer);
            this.notice.set('Dados atualizados.');
        }, (notification) => this.applyErrors(notification));
    }

    private startCreate(): void {
        this.email.set(this.session.principal()?.subject ?? '');
        this.mode.set('create');
    }

    private showView(customer: CustomerView): void {
        this.customer.set(customer);
        this.name.set(customer.name);
        this.email.set(customer.email);
        this.phone.set(customer.phone);
        this.mode.set('view');
    }

    private address(): NewAddressInput {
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
        this.nameError.set(notification.byField('name')[0]?.message ?? '');
        this.emailError.set(notification.byField('email')[0]?.message ?? '');
        this.phoneError.set(notification.byField('phone')[0]?.message ?? '');
        const addressError = notification.errors.find(
            (e) => e.field === 'addresses' || e.code.startsWith('address.'),
        );
        if (addressError) {
            this.addressError.set(addressError.message);
        }
        const general = notification.errors.find((e) => e.field === undefined);
        if (general) {
            this.generalError.set(general.message);
        }
    }

    private resetErrors(): void {
        this.nameError.set('');
        this.emailError.set('');
        this.phoneError.set('');
        this.addressError.set('');
        this.generalError.set('');
        this.notice.set('');
    }
}
