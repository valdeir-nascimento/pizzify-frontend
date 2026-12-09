import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { Cep } from '../../domain/cep';
import { CepSuggestion } from '../../domain/cep-suggestion';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { CepLookupGateway } from '../ports/cep-lookup.gateway';
import { LookupCepQuery } from './lookup-cep.query';

@Injectable()
export class LookupCepUseCase implements UseCase<LookupCepQuery, CepSuggestion> {
    private readonly gateway = inject(CepLookupGateway);

    async execute(query: LookupCepQuery): Promise<Result<CepSuggestion>> {
        // Valida o formato localmente antes de consultar (espelha a regra do backend).
        const cep = captureDomainErrors(() => Cep.of(query.rawCep));
        if (cep.isFailure()) {
            return Result.failure<CepSuggestion>(cep.notification());
        }
        return this.gateway.lookup(cep.value());
    }
}
