import { MovementType } from '../../domain/movement-type';
import { Query } from '../common/use-case';

export class ListMovementsQuery implements Query {
    private constructor(
        readonly stockItemId: string,
        readonly type: MovementType | null,
        readonly from: string | null,
        readonly to: string | null,
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options: {
        stockItemId: string;
        type?: MovementType;
        from?: string;
        to?: string;
        page?: number;
        size?: number;
    }): ListMovementsQuery {
        return new ListMovementsQuery(
            options.stockItemId,
            options.type ?? null,
            options.from?.trim() || null,
            options.to?.trim() || null,
            options.page ?? 0,
            options.size ?? 20,
        );
    }
}
