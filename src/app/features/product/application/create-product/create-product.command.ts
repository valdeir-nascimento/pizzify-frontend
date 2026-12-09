import { NewProductInput } from '../../domain/product';
import { Command } from '../common/use-case';

export class CreateProductCommand implements Command {
    private constructor(readonly input: NewProductInput) {}

    static of(input: NewProductInput): CreateProductCommand {
        return new CreateProductCommand(input);
    }
}
