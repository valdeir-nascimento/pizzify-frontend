import { Command } from '../common/use-case';

export class DispatchToKitchenCommand implements Command {
    private constructor(readonly orderId: string) {}

    static of(orderId: string): DispatchToKitchenCommand {
        return new DispatchToKitchenCommand(orderId);
    }
}
