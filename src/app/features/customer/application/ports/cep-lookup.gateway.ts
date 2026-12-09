import { Result } from '@core/result';
import { Cep } from '../../domain/cep';
import { CepSuggestion } from '../../domain/cep-suggestion';

export abstract class CepLookupGateway {
    abstract lookup(cep: Cep): Promise<Result<CepSuggestion>>;
}
