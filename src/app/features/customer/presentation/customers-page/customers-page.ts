import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { CustomerView } from '../../application/common/views';
import { ListCustomersQuery } from '../../application/list-customers/list-customers.query';
import { ListCustomersUseCase } from '../../application/list-customers/list-customers.use-case';

@Component({
    selector: 'pz-customers-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton],
    templateUrl: './customers-page.html',
    styleUrl: './customers-page.scss',
})
export class CustomersPage implements OnInit {
    private readonly listCustomers = inject(ListCustomersUseCase);

    readonly customers = signal<readonly CustomerView[]>([]);
    readonly loading = signal(false);
    readonly page = signal(0);
    readonly totalPages = signal(0);

    readonly hasPrev = computed(() => this.page() > 0);
    readonly hasNext = computed(() => this.page() + 1 < this.totalPages());

    ngOnInit(): void {
        void this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        const result = await this.listCustomers.execute(ListCustomersQuery.of({ page: this.page() }));
        this.loading.set(false);
        result.fold(
            (page) => {
                this.customers.set(page.content);
                this.totalPages.set(page.totalPages);
            },
            () => {
                this.customers.set([]);
                this.totalPages.set(0);
            },
        );
    }

    prev(): void {
        if (this.hasPrev()) {
            this.page.update((p) => p - 1);
            void this.reload();
        }
    }

    next(): void {
        if (this.hasNext()) {
            this.page.update((p) => p + 1);
            void this.reload();
        }
    }
}
