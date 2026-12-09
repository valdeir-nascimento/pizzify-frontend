import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Notification, Result } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { PzInput } from '@shared/ui/input/pz-input';
import { CategoryStatus } from '../../domain/category-status';
import { CategoryView } from '../../application/common/views';
import { ListCategoriesQuery } from '../../application/list-categories/list-categories.query';
import { ListCategoriesUseCase } from '../../application/list-categories/list-categories.use-case';
import { CreateCategoryCommand } from '../../application/create-category/create-category.command';
import { CreateCategoryUseCase } from '../../application/create-category/create-category.use-case';
import { UpdateCategoryCommand } from '../../application/update-category/update-category.command';
import { UpdateCategoryUseCase } from '../../application/update-category/update-category.use-case';
import { DeactivateCategoryCommand } from '../../application/deactivate-category/deactivate-category.command';
import { DeactivateCategoryUseCase } from '../../application/deactivate-category/deactivate-category.use-case';
import { ReactivateCategoryCommand } from '../../application/reactivate-category/reactivate-category.command';
import { ReactivateCategoryUseCase } from '../../application/reactivate-category/reactivate-category.use-case';

type Mode = 'list' | 'add' | 'edit';
type Filter = 'ALL' | CategoryStatus;

@Component({
    selector: 'pz-categories-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton, PzInput],
    templateUrl: './categories-page.html',
    styleUrl: './categories-page.scss',
})
export class CategoriesPage implements OnInit {
    private readonly listCategories = inject(ListCategoriesUseCase);
    private readonly createCategory = inject(CreateCategoryUseCase);
    private readonly updateCategory = inject(UpdateCategoryUseCase);
    private readonly deactivateCategory = inject(DeactivateCategoryUseCase);
    private readonly reactivateCategory = inject(ReactivateCategoryUseCase);

    readonly CategoryStatus = CategoryStatus;

    readonly categories = signal<readonly CategoryView[]>([]);
    readonly loading = signal(false);
    readonly busy = signal(false);
    readonly mode = signal<Mode>('list');
    readonly editingId = signal<string | null>(null);
    readonly filter = signal<Filter>('ALL');
    readonly page = signal(0);
    readonly totalPages = signal(0);

    readonly name = signal('');
    readonly nameError = signal('');
    readonly generalError = signal('');
    readonly notice = signal('');

    readonly hasPrev = computed(() => this.page() > 0);
    readonly hasNext = computed(() => this.page() + 1 < this.totalPages());

    ngOnInit(): void {
        void this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        const current = this.filter();
        const status = current === 'ALL' ? undefined : current;
        const result = await this.listCategories.execute(
            ListCategoriesQuery.of({ status, page: this.page() }),
        );
        this.loading.set(false);
        result.fold(
            (pageView) => {
                this.categories.set(pageView.content);
                this.totalPages.set(pageView.totalPages);
            },
            () => {
                this.categories.set([]);
                this.totalPages.set(0);
            },
        );
    }

    setFilter(filter: Filter): void {
        this.filter.set(filter);
        this.page.set(0);
        void this.reload();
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

    startAdd(): void {
        this.name.set('');
        this.resetFeedback();
        this.editingId.set(null);
        this.mode.set('add');
    }

    startEdit(category: CategoryView): void {
        this.name.set(category.name);
        this.resetFeedback();
        this.editingId.set(category.id);
        this.mode.set('edit');
    }

    cancel(): void {
        this.mode.set('list');
        this.name.set('');
        this.resetFeedback();
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetFeedback();
        this.busy.set(true);
        const input = { name: this.name() };
        if (this.mode() === 'edit') {
            const id = this.editingId();
            if (id) {
                await this.run(
                    () => this.updateCategory.execute(UpdateCategoryCommand.of(id, input)),
                    'Categoria atualizada.',
                );
            }
        } else {
            await this.run(
                () => this.createCategory.execute(CreateCategoryCommand.of(input)),
                'Categoria criada.',
            );
        }
        this.busy.set(false);
    }

    async onDeactivate(category: CategoryView): Promise<void> {
        this.resetFeedback();
        this.busy.set(true);
        await this.run(
            () => this.deactivateCategory.execute(DeactivateCategoryCommand.of(category.id)),
            'Categoria desativada.',
        );
        this.busy.set(false);
    }

    async onReactivate(category: CategoryView): Promise<void> {
        this.resetFeedback();
        this.busy.set(true);
        await this.run(
            () => this.reactivateCategory.execute(ReactivateCategoryCommand.of(category.id)),
            'Categoria reativada.',
        );
        this.busy.set(false);
    }

    private async run(action: () => Promise<Result<unknown>>, successNotice: string): Promise<void> {
        const result = await action();
        if (result.isSuccess()) {
            await this.reload();
            this.mode.set('list');
            this.name.set('');
            this.notice.set(successNotice);
        } else {
            this.applyErrors(result.notification());
        }
    }

    private applyErrors(notification: Notification): void {
        const nameErr = notification.errors.find((e) => e.code.startsWith('category.name'));
        this.nameError.set(nameErr?.message ?? '');
        const general = notification.errors.find((e) => !e.code.startsWith('category.name'));
        if (general) {
            this.generalError.set(general.message);
        }
    }

    private resetFeedback(): void {
        this.nameError.set('');
        this.generalError.set('');
        this.notice.set('');
    }
}
