import {
    ChangeDetectionStrategy,
    Component,
    OnInit,
    computed,
    inject,
    input,
    signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { NewAddressInput } from '../../domain/delivery-address';
import { CreateCustomerCommand } from '../../application/create-customer/create-customer.command';
import { CreateCustomerUseCase } from '../../application/create-customer/create-customer.use-case';
import { GetCustomerQuery } from '../../application/get-customer/get-customer.query';
import { GetCustomerUseCase } from '../../application/get-customer/get-customer.use-case';
import { UpdateCustomerCommand } from '../../application/update-customer/update-customer.command';
import { UpdateCustomerUseCase } from '../../application/update-customer/update-customer.use-case';

@Component({
    selector: 'pz-customer-form',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzInput, PzButton, PzPanel],
    templateUrl: './customer-form.html',
    styleUrl: './customer-form.scss',
})
export class CustomerForm implements OnInit {
    private readonly createCustomer = inject(CreateCustomerUseCase);
    private readonly updateCustomer = inject(UpdateCustomerUseCase);
    private readonly getCustomer = inject(GetCustomerUseCase);
    private readonly router = inject(Router);

    readonly id = input<string>();
    readonly isEdit = computed(() => !!this.id());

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

    ngOnInit(): void {
        const id = this.id();
        if (id) {
            void this.loadForEdit(id);
        }
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetErrors();
        this.submitting.set(true);

        const id = this.id();
        const result = id
            ? await this.updateCustomer.execute(
                  UpdateCustomerCommand.of(id, this.name(), this.email(), this.phone()),
              )
            : await this.createCustomer.execute(
                  CreateCustomerCommand.of(this.name(), this.email(), this.phone(), [this.address()]),
              );
        this.submitting.set(false);

        result.fold(
            () => void this.router.navigate(['/admin/clientes']),
            (notification) => this.applyErrors(notification),
        );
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

    private async loadForEdit(id: string): Promise<void> {
        const result = await this.getCustomer.execute(GetCustomerQuery.of(id));
        result.fold(
            (customer) => {
                this.name.set(customer.name);
                this.email.set(customer.email);
                this.phone.set(customer.phone);
            },
            (notification) =>
                this.generalError.set(notification.errors[0]?.message ?? 'Cliente não encontrado.'),
        );
    }

    private applyErrors(notification: Notification): void {
        this.nameError.set(notification.byField('name')[0]?.message ?? '');
        this.emailError.set(notification.byField('email')[0]?.message ?? '');
        this.phoneError.set(notification.byField('phone')[0]?.message ?? '');
        // Qualquer erro de endereço (campo próprio ou 'addresses') é consolidado numa linha.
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
    }
}
