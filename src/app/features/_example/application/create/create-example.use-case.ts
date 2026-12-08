import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { Example } from '../../domain/example';
import { ExampleGateway } from '../ports/example.gateway';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { ExampleView, toExampleView } from '../common/example-view';
import { UseCase } from '../common/use-case';
import { CreateExampleCommand } from './create-example.command';

/**
 * Caso de uso de escrita: valida via domínio (Factory Method), persiste pela porta
 * e devolve a projeção. Falhas de validação viram `Result.failure` (não exceção).
 */
@Injectable()
export class CreateExampleUseCase implements UseCase<CreateExampleCommand, ExampleView> {
    private readonly gateway = inject(ExampleGateway);

    async execute(command: CreateExampleCommand): Promise<Result<ExampleView>> {
        const built = captureDomainErrors(() => Example.create(command.id, command.name));
        if (built.isFailure()) {
            return Result.failure<ExampleView>(built.notification());
        }

        const saved = await this.gateway.create(built.value());
        return saved.map(toExampleView);
    }
}
