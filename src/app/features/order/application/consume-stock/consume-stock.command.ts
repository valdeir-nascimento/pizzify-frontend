import { Command } from '../common/use-case';

export class ConsumeStockCommand implements Command {
    private constructor(readonly orderId: string) {}

    static of(orderId: string): ConsumeStockCommand {
        return new ConsumeStockCommand(orderId);
    }
}
