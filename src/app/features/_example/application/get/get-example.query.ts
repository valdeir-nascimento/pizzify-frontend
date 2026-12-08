import { Query } from '../common/use-case';

/** Consulta de leitura: busca um exemplo por identificador. */
export class GetExampleQuery implements Query {
    private constructor(readonly id: string) {}

    static of(id: string): GetExampleQuery {
        return new GetExampleQuery(id);
    }
}
