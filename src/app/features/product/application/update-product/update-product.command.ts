import { NewProductInput } from '../../domain/product';
import { Command } from '../common/use-case';

export class UpdateProductCommand implements Command {
    private constructor(
        readonly id: string,
        readonly input: NewProductInput,
    ) {}

    static of(id: string, input: NewProductInput): UpdateProductCommand {
        return new UpdateProductCommand(id, input);
    }
}
