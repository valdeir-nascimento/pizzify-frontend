import { AggregatedDomainError, DomainError } from './domain-error';
import { ProductName } from './product-name';
import { ProductDescription } from './product-description';
import { CategoryId } from './category-id';
import { Price } from './price';

export interface NewProductInput {
    readonly name: string;
    readonly description?: string;
    readonly categoryId: string;
    readonly price: number | string;
}

export class ProductData {
    private constructor(
        readonly name: string,
        readonly description: string | null,
        readonly categoryId: string,
        readonly price: Price,
    ) {}

    static of(input: NewProductInput): ProductData {
        const errors: DomainError[] = [];
        const collect = <T>(factory: () => T): T | undefined => {
            try {
                return factory();
            } catch (error) {
                if (error instanceof DomainError) {
                    errors.push(error);
                    return undefined;
                }
                throw error;
            }
        };

        const name = collect(() => ProductName.of(input.name).value);
        const description = collect(() => ProductDescription.of(input.description).value);
        const categoryId = collect(() => CategoryId.of(input.categoryId).value);
        const price = collect(() => Price.of(input.price));

        if (errors.length > 0) {
            throw new AggregatedDomainError(errors);
        }
        return new ProductData(name!, description ?? null, categoryId!, price!);
    }
}
