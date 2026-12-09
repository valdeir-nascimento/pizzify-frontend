import { StockItemStatus } from '../../domain/stock-item-status';
import { Command } from '../common/use-case';

export class SetStockItemStatusCommand implements Command {
    private constructor(
        readonly id: string,
        readonly target: StockItemStatus,
    ) {}

    static of(id: string, target: StockItemStatus): SetStockItemStatusCommand {
        return new SetStockItemStatusCommand(id, target);
    }
}
