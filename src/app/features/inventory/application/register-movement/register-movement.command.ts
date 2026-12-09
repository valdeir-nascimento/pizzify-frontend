import { MovementType } from '../../domain/movement-type';
import { Command } from '../common/use-case';

export class RegisterMovementCommand implements Command {
    private constructor(
        readonly id: string,
        readonly type: MovementType,
        readonly quantity: number | string,
        readonly reason: string | null,
    ) {}

    static of(input: {
        id: string;
        type: MovementType;
        quantity: number | string;
        reason?: string | null;
    }): RegisterMovementCommand {
        const reason = input.reason?.trim();
        return new RegisterMovementCommand(input.id, input.type, input.quantity, reason ? reason : null);
    }
}
