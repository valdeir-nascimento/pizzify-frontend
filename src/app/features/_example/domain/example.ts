import { ExampleId } from './example-id';
import { ExampleName } from './example-name';

/**
 * Aggregate Root de exemplo (molde das features 015–027). Nasce válido via factory;
 * operações retornam uma nova instância (imutável). TypeScript puro.
 */
export class Example {
    private constructor(
        readonly id: ExampleId,
        readonly name: ExampleName,
        readonly active: boolean,
    ) {}

    /** Cria um novo exemplo (ativo). Valida invariantes via Value Objects. */
    static create(id: string, name: string): Example {
        return new Example(ExampleId.of(id), ExampleName.of(name), true);
    }

    /** Reconstrói a partir de dados já persistidos (vindos do backend). */
    static restore(id: string, name: string, active: boolean): Example {
        return new Example(ExampleId.of(id), ExampleName.of(name), active);
    }

    rename(name: string): Example {
        return new Example(this.id, ExampleName.of(name), this.active);
    }

    deactivate(): Example {
        return new Example(this.id, this.name, false);
    }
}
