import { Command } from '../common/use-case';

/** Comando de escrita: cria um novo exemplo. */
export class CreateExampleCommand implements Command {
    private constructor(
        readonly id: string,
        readonly name: string,
    ) {}

    static of(id: string, name: string): CreateExampleCommand {
        return new CreateExampleCommand(id, name);
    }
}
