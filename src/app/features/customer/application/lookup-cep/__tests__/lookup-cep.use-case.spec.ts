import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { Cep } from '../../../domain/cep';
import { CepSuggestion } from '../../../domain/cep-suggestion';
import { CepLookupGateway } from '../../ports/cep-lookup.gateway';
import { LookupCepUseCase } from '../lookup-cep.use-case';
import { LookupCepQuery } from '../lookup-cep.query';

const A_SUGGESTION: CepSuggestion = {
    street: 'Praça da Sé',
    district: 'Sé',
    city: 'São Paulo',
    state: 'SP',
};

class FakeCepLookupGateway extends CepLookupGateway {
    result: Result<CepSuggestion> = Result.success(A_SUGGESTION);
    called = false;
    lastCep: Cep | null = null;
    async lookup(cep: Cep): Promise<Result<CepSuggestion>> {
        this.called = true;
        this.lastCep = cep;
        return this.result;
    }
}

describe('LookupCepUseCase', () => {
    let gateway: FakeCepLookupGateway;

    beforeEach(() => {
        gateway = new FakeCepLookupGateway();
        TestBed.configureTestingModule({
            providers: [{ provide: CepLookupGateway, useValue: gateway }, LookupCepUseCase],
        });
    });

    it('normaliza e consulta quando o CEP é válido', async () => {
        const result = await TestBed.inject(LookupCepUseCase).execute(LookupCepQuery.of('01001-000'));

        expect(result.isSuccess()).toBe(true);
        expect(gateway.called).toBe(true);
        expect(gateway.lastCep?.value).toBe('01001000');
        expect(result.value()).toEqual(A_SUGGESTION);
    });

    it('barra CEP inválido antes de tocar na porta', async () => {
        const result = await TestBed.inject(LookupCepUseCase).execute(LookupCepQuery.of('123'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().byField('zipCode').length).toBe(1);
        expect(result.notification().errors[0].code).toBe('cep.invalid');
        expect(gateway.called).toBe(false);
    });

    it('propaga a falha do backend (CEP não encontrado)', async () => {
        gateway.result = Result.failure<CepSuggestion>(
            Notification.create().add(NotificationError.of('cep.not_found', 'CEP não encontrado.')),
        );

        const result = await TestBed.inject(LookupCepUseCase).execute(LookupCepQuery.of('99999999'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].code).toBe('cep.not_found');
    });
});
