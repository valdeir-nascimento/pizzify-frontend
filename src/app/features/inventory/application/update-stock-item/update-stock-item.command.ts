import { UnitOfMeasure } from '../../domain/unit-of-measure';
import { Command } from '../common/use-case';

export class UpdateStockItemCommand implements Command {
    private constructor(
        readonly id: string,
        readonly name: string,
        readonly unit: UnitOfMeasure,
        readonly minimumQuantity: number | string,
    ) {}

    static of(input: {
        id: string;
        name: string;
        unit: UnitOfMeasure;
        minimumQuantity: number | string;
    }): UpdateStockItemCommand {
        return new UpdateStockItemCommand(input.id, input.name, input.unit, input.minimumQuantity);
    }
}
