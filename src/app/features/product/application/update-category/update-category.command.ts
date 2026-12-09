import { NewCategoryInput } from '../../domain/category';
import { Command } from '../common/use-case';

export class UpdateCategoryCommand implements Command {
    private constructor(
        readonly id: string,
        readonly input: NewCategoryInput,
    ) {}

    static of(id: string, input: NewCategoryInput): UpdateCategoryCommand {
        return new UpdateCategoryCommand(id, input);
    }
}
