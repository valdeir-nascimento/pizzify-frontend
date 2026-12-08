import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { ExampleGateway } from '../ports/example.gateway';
import { ExampleView, toExampleView } from '../common/example-view';
import { UseCase } from '../common/use-case';
import { GetExampleQuery } from './get-example.query';

/** Caso de uso de leitura: obtém um exemplo e o projeta para a tela. */
@Injectable()
export class GetExampleUseCase implements UseCase<GetExampleQuery, ExampleView> {
    private readonly gateway = inject(ExampleGateway);

    async execute(query: GetExampleQuery): Promise<Result<ExampleView>> {
        const result = await this.gateway.findById(query.id);
        return result.map(toExampleView);
    }
}
