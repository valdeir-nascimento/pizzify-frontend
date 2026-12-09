import { CepMapper } from '../cep.mapper';
import { aCepLookupResponseBody } from '@testing/builders/customer.builder';

describe('CepMapper.toSuggestion', () => {
    it('mapeia o corpo 200 em CepSuggestion com UF em maiúsculo', () => {
        const suggestion = CepMapper.toSuggestion(
            aCepLookupResponseBody({ street: 'Praça da Sé', district: 'Sé', city: 'São Paulo', state: 'sp' }),
        );

        expect(suggestion).toEqual({
            street: 'Praça da Sé',
            district: 'Sé',
            city: 'São Paulo',
            state: 'SP',
        });
    });

    it('preserva logradouro e bairro vazios (CEP geral de cidade)', () => {
        const suggestion = CepMapper.toSuggestion(
            aCepLookupResponseBody({ street: '', district: '', city: 'São Paulo', state: 'SP' }),
        );

        expect(suggestion.street).toBe('');
        expect(suggestion.district).toBe('');
        expect(suggestion.city).toBe('São Paulo');
    });

    it('aplica trim aos campos', () => {
        const suggestion = CepMapper.toSuggestion(
            aCepLookupResponseBody({ street: '  Rua A  ', city: '  Campinas  ' }),
        );

        expect(suggestion.street).toBe('Rua A');
        expect(suggestion.city).toBe('Campinas');
    });
});
