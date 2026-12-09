import { NewCategoryInput } from '../../domain/category';
import { Command } from '../common/use-case';

export class CreateCategoryCommand implements Command {
    private constructor(readonly input: NewCategoryInput) {}

    static of(input: NewCategoryInput): CreateCategoryCommand {
        return new CreateCategoryCommand(input);
    }
}
