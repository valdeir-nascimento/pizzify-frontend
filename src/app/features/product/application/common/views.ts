import { CategoryStatus } from '../../domain/category-status';
import { ProductAvailability } from '../../domain/product-availability';
import { Price } from '../../domain/price';

export interface CategoryView {
    readonly id: string;
    readonly name: string;
    readonly status: CategoryStatus;
}

export interface CategoryPageView {
    readonly content: readonly CategoryView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface ProductView {
    readonly id: string;
    readonly name: string;
    readonly description: string | null;
    readonly categoryId: string;
    readonly price: Price;
    readonly availability: ProductAvailability;
}

export interface ProductPageView {
    readonly content: readonly ProductView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

/** Seção da vitrine: uma categoria e seus produtos disponíveis. */
export interface MenuSectionView {
    readonly category: CategoryView;
    readonly products: readonly ProductView[];
}

export interface MenuView {
    readonly sections: readonly MenuSectionView[];
}
