import { Query } from '../common/use-case';

export class LoadMenuQuery implements Query {
    private constructor() {}

    static of(): LoadMenuQuery {
        return new LoadMenuQuery();
    }
}
