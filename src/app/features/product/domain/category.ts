import { CategoryName } from './category-name';
import { AggregatedDomainError, DomainError } from './domain-error';

export interface NewCategoryInput {
    readonly name: string;
}

export class CategoryData {
    private constructor(readonly name: string) {}

    static of(input: NewCategoryInput): CategoryData {
        const errors: DomainError[] = [];
        let name = '';
        try {
            name = CategoryName.of(input.name).value;
        } catch (error) {
            if (error instanceof DomainError) {
                errors.push(error);
            } else {
                throw error;
            }
        }
        if (errors.length > 0) {
            throw new AggregatedDomainError(errors);
        }
        return new CategoryData(name);
    }
}
