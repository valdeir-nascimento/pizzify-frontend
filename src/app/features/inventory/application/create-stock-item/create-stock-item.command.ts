import { UnitOfMeasure } from '../../domain/unit-of-measure';
import { Command } from '../common/use-case';

export class CreateStockItemCommand implements Command {
    private constructor(
        readonly name: string,
        readonly unit: UnitOfMeasure,
        readonly minimumQuantity: number | string,
    ) {}

    static of(input: { name: string; unit: UnitOfMeasure; minimumQuantity: number | string }): CreateStockItemCommand {
        return new CreateStockItemCommand(input.name, input.unit, input.minimumQuantity);
    }
}
