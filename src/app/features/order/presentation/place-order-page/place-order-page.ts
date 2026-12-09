import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import {
    AddressOptionView,
    CustomerOptionView,
    ProductOptionView,
} from '../../application/common/views';
import { DeliveryType } from '../../domain/delivery-type';
import { NewOrderInput } from '../../domain/place-order';
import { PlaceOrderCommand } from '../../application/place-order/place-order.command';
import { PlaceOrderUseCase } from '../../application/place-order/place-order.use-case';
import { ListActiveCustomersUseCase } from '../../application/lookups/list-active-customers.use-case';
import { ListCustomerAddressesUseCase } from '../../application/lookups/list-customer-addresses.use-case';
import { ListAvailableProductsUseCase } from '../../application/lookups/list-available-products.use-case';

interface DraftLine {
    readonly productId: string;
    readonly productName: string;
    readonly quantity: number;
}

@Component({
    selector: 'pz-place-order-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton],
    templateUrl: './place-order-page.html',
    styleUrl: './place-order-page.scss',
})
export class PlaceOrderPage implements OnInit {
    private readonly placeOrder = inject(PlaceOrderUseCase);
    private readonly listCustomers = inject(ListActiveCustomersUseCase);
    private readonly listAddresses = inject(ListCustomerAddressesUseCase);
    private readonly listProducts = inject(ListAvailableProductsUseCase);
    private readonly router = inject(Router);

    readonly DeliveryType = DeliveryType;

    readonly customers = signal<readonly CustomerOptionView[]>([]);
    readonly products = signal<readonly ProductOptionView[]>([]);
    readonly addresses = signal<readonly AddressOptionView[]>([]);

    readonly customerId = signal('');
    readonly deliveryType = signal<DeliveryType>(DeliveryType.ENTREGA);
    readonly addressId = signal('');
    readonly items = signal<readonly DraftLine[]>([]);

    readonly draftProductId = signal('');
    readonly draftQuantity = signal('1');

    readonly customerError = signal('');
    readonly addressError = signal('');
    readonly itemsError = signal('');
    readonly generalError = signal('');
    readonly submitting = signal(false);

    readonly isDelivery = computed(() => this.deliveryType() === DeliveryType.ENTREGA);
    readonly canSubmit = computed(() => this.items().length > 0 && this.customerId() !== '');

    ngOnInit(): void {
        void this.init();
    }

    private async init(): Promise<void> {
        await Promise.all([this.loadCustomers(), this.loadProducts()]);
    }

    async onCustomerChange(event: Event): Promise<void> {
        this.customerId.set((event.target as HTMLSelectElement).value);
        this.addressId.set('');
        this.addresses.set([]);
        if (this.isDelivery() && this.customerId()) {
            await this.loadAddresses();
        }
    }

    async onTypeChange(event: Event): Promise<void> {
        this.deliveryType.set((event.target as HTMLSelectElement).value as DeliveryType);
        if (this.isDelivery()) {
            if (this.customerId()) {
                await this.loadAddresses();
            }
        } else {
            this.addressId.set('');
            this.addresses.set([]);
        }
    }

    onAddressChange(event: Event): void {
        this.addressId.set((event.target as HTMLSelectElement).value);
    }

    onProductChange(event: Event): void {
        this.draftProductId.set((event.target as HTMLSelectElement).value);
    }

    onQuantityInput(event: Event): void {
        this.draftQuantity.set((event.target as HTMLInputElement).value);
    }

    addItem(): void {
        const productId = this.draftProductId();
        const quantity = Math.trunc(Number(this.draftQuantity()));
        if (!productId || !Number.isInteger(quantity) || quantity < 1) {
            return;
        }
        const product = this.products().find((p) => p.id === productId);
        if (!product) {
            return;
        }
        const existing = this.items().find((line) => line.productId === productId);
        if (existing) {
            this.items.update((lines) =>
                lines.map((line) =>
                    line.productId === productId ? { ...line, quantity: line.quantity + quantity } : line,
                ),
            );
        } else {
            this.items.update((lines) => [...lines, { productId, productName: product.name, quantity }]);
        }
        this.draftProductId.set('');
        this.draftQuantity.set('1');
    }

    removeItem(productId: string): void {
        this.items.update((lines) => lines.filter((line) => line.productId !== productId));
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetErrors();
        this.submitting.set(true);
        const result = await this.placeOrder.execute(PlaceOrderCommand.of(this.form()));
        this.submitting.set(false);
        result.fold(
            (order) => void this.router.navigate(['/admin/pedidos', order.id]),
            (notification) => this.applyErrors(notification),
        );
    }

    private form(): NewOrderInput {
        return {
            customerId: this.customerId(),
            deliveryType: this.deliveryType(),
            addressId: this.isDelivery() ? this.addressId() : null,
            items: this.items().map((line) => ({ productId: line.productId, quantity: line.quantity })),
        };
    }

    private applyErrors(notification: Notification): void {
        this.customerError.set(
            notification.errors.find((e) => e.field === 'customerId' || e.code.startsWith('order.customer'))
                ?.message ?? '',
        );
        this.addressError.set(
            notification.errors.find((e) => e.field === 'addressId' || e.code.startsWith('order.address'))
                ?.message ?? '',
        );
        this.itemsError.set(
            notification.errors.find(
                (e) =>
                    e.field === 'items' ||
                    e.field === 'quantity' ||
                    e.code.startsWith('order.item') ||
                    e.code === 'order.items.required',
            )?.message ?? '',
        );
        const handled = new Set(['customerId', 'addressId', 'items', 'quantity']);
        const general = notification.errors.find(
            (e) =>
                !handled.has(e.field ?? '') &&
                !e.code.startsWith('order.customer') &&
                !e.code.startsWith('order.address') &&
                !e.code.startsWith('order.item') &&
                e.code !== 'order.items.required' &&
                e.code !== 'order.validation_failed',
        );
        if (general) {
            this.generalError.set(general.message);
        }
    }

    private resetErrors(): void {
        this.customerError.set('');
        this.addressError.set('');
        this.itemsError.set('');
        this.generalError.set('');
    }

    private async loadCustomers(): Promise<void> {
        const result = await this.listCustomers.execute();
        result.fold(
            (customers) => this.customers.set(customers),
            () => this.customers.set([]),
        );
    }

    private async loadProducts(): Promise<void> {
        const result = await this.listProducts.execute();
        result.fold(
            (products) => this.products.set(products),
            () => this.products.set([]),
        );
    }

    private async loadAddresses(): Promise<void> {
        const result = await this.listAddresses.execute(this.customerId());
        result.fold(
            (addresses) => this.addresses.set(addresses),
            () => this.addresses.set([]),
        );
    }
}
