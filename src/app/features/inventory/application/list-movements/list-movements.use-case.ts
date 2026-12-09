import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { MovementPageView } from '../common/views';
import { InventoryGateway } from '../ports/inventory.gateway';
import { ListMovementsQuery } from './list-movements.query';

@Injectable()
export class ListMovementsUseCase implements UseCase<ListMovementsQuery, MovementPageView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(query: ListMovementsQuery): Promise<Result<MovementPageView>> {
        return this.gateway.listMovements(query);
    }
}
