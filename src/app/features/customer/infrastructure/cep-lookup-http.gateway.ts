import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { Cep } from '../domain/cep';
import { CepSuggestion } from '../domain/cep-suggestion';
import { CepLookupGateway } from '../application/ports/cep-lookup.gateway';
import { CepLookupResponseDto } from './customer.dto';
import { CepMapper } from './cep.mapper';

@Injectable()
export class CepLookupHttpGateway extends CepLookupGateway {
    private readonly http = inject(HttpGateway);

    override async lookup(cep: Cep): Promise<Result<CepSuggestion>> {
        const result = await this.http.get<CepLookupResponseDto>(`/cep/${cep.value}`);
        return result.map(CepMapper.toSuggestion);
    }
}
