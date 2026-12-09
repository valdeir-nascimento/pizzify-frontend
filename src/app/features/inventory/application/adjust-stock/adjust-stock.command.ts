import { Command } from '../common/use-case';

export class AdjustStockCommand implements Command {
    private constructor(
        readonly id: string,
        readonly countedQuantity: number | string,
        readonly reason: string | null,
    ) {}

    static of(input: { id: string; countedQuantity: number | string; reason?: string | null }): AdjustStockCommand {
        const reason = input.reason?.trim();
        return new AdjustStockCommand(input.id, input.countedQuantity, reason ? reason : null);
    }
}
