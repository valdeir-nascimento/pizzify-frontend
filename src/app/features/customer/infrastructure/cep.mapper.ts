import { CepSuggestion } from '../domain/cep-suggestion';
import { CepLookupResponseDto } from './customer.dto';

export const CepMapper = {
    toSuggestion(dto: CepLookupResponseDto): CepSuggestion {
        return {
            street: (dto.street ?? '').trim(),
            district: (dto.district ?? '').trim(),
            city: (dto.city ?? '').trim(),
            state: (dto.state ?? '').trim().toUpperCase(),
        };
    },
};
