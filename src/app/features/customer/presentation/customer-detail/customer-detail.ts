import {
    ChangeDetectionStrategy,
    Component,
    OnInit,
    inject,
    input,
    signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Result } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { AddressManager } from '../address-manager/address-manager';
import { CustomerView } from '../../application/common/views';
import { CustomerStatus } from '../../domain/customer-status';
import { GetCustomerQuery } from '../../application/get-customer/get-customer.query';
import { GetCustomerUseCase } from '../../application/get-customer/get-customer.use-case';
import { DeactivateCustomerCommand } from '../../application/deactivate-customer/deactivate-customer.command';
import { DeactivateCustomerUseCase } from '../../application/deactivate-customer/deactivate-customer.use-case';

@Component({
    selector: 'pz-customer-detail',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, DatePipe, PzPanel, PzButton, AddressManager],
    templateUrl: './customer-detail.html',
    styleUrl: './customer-detail.scss',
})
export class CustomerDetail implements OnInit {
    private readonly getCustomer = inject(GetCustomerUseCase);
    private readonly deactivateCustomer = inject(DeactivateCustomerUseCase);

    readonly id = input.required<string>();

    readonly customer = signal<CustomerView | null>(null);
    readonly loading = signal(false);
    readonly busy = signal(false);
    readonly error = signal('');
    readonly notice = signal('');

    readonly inactive = CustomerStatus.INATIVO;

    ngOnInit(): void {
        void this.load();
    }

    async onDeactivate(): Promise<void> {
        await this.mutate(() => this.deactivateCustomer.execute(DeactivateCustomerCommand.of(this.id())));
    }

    private async load(): Promise<void> {
        this.loading.set(true);
        this.error.set('');
        const result = await this.getCustomer.execute(GetCustomerQuery.of(this.id()));
        this.loading.set(false);
        result.fold(
            (customer) => this.customer.set(customer),
            (notification) => this.error.set(notification.errors[0]?.message ?? 'Cliente não encontrado.'),
        );
    }

    private async mutate(action: () => Promise<Result<CustomerView>>): Promise<void> {
        this.busy.set(true);
        this.notice.set('');
        this.error.set('');
        const result = await action();
        this.busy.set(false);
        result.fold(
            (customer) => {
                this.customer.set(customer);
                this.notice.set('Operação concluída.');
            },
            (notification) => this.error.set(notification.errors[0]?.message ?? 'Não foi possível concluir.'),
        );
    }
}
