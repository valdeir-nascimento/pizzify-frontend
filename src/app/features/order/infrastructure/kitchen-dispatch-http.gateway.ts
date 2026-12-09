import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { KitchenDispatchGateway } from '../application/ports/kitchen-dispatch.gateway';

/** ACL de escrita da order: abre a comanda no backend 006 (POST /kitchen/tickets). */
@Injectable()
export class KitchenDispatchHttpGateway extends KitchenDispatchGateway {
    private readonly http = inject(HttpGateway);

    override async open(orderId: string): Promise<Result<void>> {
        const result = await this.http.post<unknown>('/kitchen/tickets', { orderId });
        return result.map(() => undefined);
    }
}
