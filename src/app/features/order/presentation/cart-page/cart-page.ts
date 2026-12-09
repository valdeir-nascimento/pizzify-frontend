import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartStore } from '@core/cart/cart-store';
import { CustomerLinkStore } from '@core/auth/customer-link-store';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { AddressOptionView } from '../../application/common/views';
import { DeliveryType } from '../../domain/delivery-type';
import { Money } from '../../domain/money';
import { NewOrderInput } from '../../domain/place-order';
import { PlaceOrderCommand } from '../../application/place-order/place-order.command';
import { PlaceOrderUseCase } from '../../application/place-order/place-order.use-case';
import { ListCustomerAddressesUseCase } from '../../application/lookups/list-customer-addresses.use-case';

@Component({
    selector: 'pz-cart-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton],
    templateUrl: './cart-page.html',
    styleUrl: './cart-page.scss',
})
export class CartPage implements OnInit {
    private readonly cart = inject(CartStore);
    private readonly link = inject(CustomerLinkStore);
    private readonly placeOrder = inject(PlaceOrderUseCase);
    private readonly listAddresses = inject(ListCustomerAddressesUseCase);
    private readonly router = inject(Router);

    readonly DeliveryType = DeliveryType;

    readonly items = this.cart.items;
    readonly deliveryType = signal<DeliveryType>(DeliveryType.ENTREGA);
    readonly addressId = signal('');
    readonly addresses = signal<readonly AddressOptionView[]>([]);
    readonly customerId = signal<string | null>(null);

    readonly addressError = signal('');
    readonly generalError = signal('');
    readonly submitting = signal(false);

    readonly isEmpty = computed(() => this.items().length === 0);
    readonly isDelivery = computed(() => this.deliveryType() === DeliveryType.ENTREGA);
    readonly hasLink = computed(() => this.customerId() !== null);
    readonly total = computed(() => Money.of(this.cart.total()));

    ngOnInit(): void {
        this.customerId.set(this.link.currentCustomerId());
        if (this.hasLink() && this.isDelivery()) {
            void this.loadAddresses();
        }
    }

    subtotal(unitPrice: number, quantity: number): string {
        return Money.of(unitPrice * quantity).format();
    }

    unit(unitPrice: number): string {
        return Money.of(unitPrice).format();
    }

    onQuantityInput(productId: string, event: Event): void {
        const value = Math.trunc(Number((event.target as HTMLInputElement).value));
        this.cart.setQuantity(productId, value);
    }

    removeItem(productId: string): void {
        this.cart.removeItem(productId);
    }

    async onTypeChange(event: Event): Promise<void> {
        this.deliveryType.set((event.target as HTMLSelectElement).value as DeliveryType);
        if (this.isDelivery() && this.hasLink()) {
            await this.loadAddresses();
        } else {
            this.addressId.set('');
            this.addresses.set([]);
        }
    }

    onAddressChange(event: Event): void {
        this.addressId.set((event.target as HTMLSelectElement).value);
    }

    async onFinalize(): Promise<void> {
        this.addressError.set('');
        this.generalError.set('');
        const customerId = this.customerId();
        if (customerId === null || this.isEmpty()) {
            return;
        }
        this.submitting.set(true);
        const result = await this.placeOrder.execute(PlaceOrderCommand.of(this.form(customerId)));
        this.submitting.set(false);
        result.fold(
            (order) => {
                this.cart.clear();
                void this.router.navigate(['/meus-pedidos', order.id]);
            },
            (notification) => this.applyErrors(notification),
        );
    }

    private form(customerId: string): NewOrderInput {
        return {
            customerId,
            deliveryType: this.deliveryType(),
            addressId: this.isDelivery() ? this.addressId() : null,
            items: this.items().map((item) => ({ productId: item.productId, quantity: item.quantity })),
        };
    }

    private applyErrors(notification: Notification): void {
        this.addressError.set(
            notification.errors.find((e) => e.field === 'addressId' || e.code.startsWith('order.address'))
                ?.message ?? '',
        );
        const general = notification.errors.find(
            (e) => !e.code.startsWith('order.address') && e.code !== 'order.validation_failed',
        );
        if (general) {
            this.generalError.set(general.message);
        }
    }

    private async loadAddresses(): Promise<void> {
        const customerId = this.customerId();
        if (customerId === null) {
            return;
        }
        const result = await this.listAddresses.execute(customerId);
        result.fold(
            (addresses) => this.addresses.set(addresses),
            () => this.addresses.set([]),
        );
    }
}
