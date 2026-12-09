import { Query } from '../common/use-case';

export class LookupCepQuery implements Query {
    private constructor(readonly rawCep: string) {}

    static of(rawCep: string): LookupCepQuery {
        return new LookupCepQuery(rawCep);
    }
}
