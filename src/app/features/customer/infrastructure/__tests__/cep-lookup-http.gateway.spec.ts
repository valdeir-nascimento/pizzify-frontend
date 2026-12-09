import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ConfigStore } from '@core/config/config-store';
import { Cep } from '../../domain/cep';
import { CepLookupHttpGateway } from '../cep-lookup-http.gateway';
import {
    mswServer,
    lookupCepOk,
    lookupCepCityOnly,
    lookupCepNotFound,
    lookupCepUnavailable,
} from '@testing/msw';

const BASE = 'http://localhost:8080';

describe('CepLookupHttpGateway (MSW)', () => {
    let gateway: CepLookupHttpGateway;

    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(withFetch()), CepLookupHttpGateway],
        });
        TestBed.inject(ConfigStore).set({
            apiBaseUrl: BASE,
            environmentName: 'test',
            requestTimeoutMs: 1000,
            featureFlags: {},
        });
        gateway = TestBed.inject(CepLookupHttpGateway);
    });

    it('200 → CepSuggestion com UF em maiúsculo', async () => {
        mswServer.use(lookupCepOk(BASE, { street: 'Praça da Sé', district: 'Sé', city: 'São Paulo', state: 'SP' }));

        const result = await gateway.lookup(Cep.of('01001000'));

        expect(result.isSuccess()).toBe(true);
        expect(result.value()).toEqual({
            street: 'Praça da Sé',
            district: 'Sé',
            city: 'São Paulo',
            state: 'SP',
        });
    });

    it('200 de CEP geral → logradouro/bairro vazios', async () => {
        mswServer.use(lookupCepCityOnly(BASE));

        const result = await gateway.lookup(Cep.of('01000000'));

        expect(result.isSuccess()).toBe(true);
        expect(result.value().street).toBe('');
        expect(result.value().city).toBe('São Paulo');
    });

    it('404 → failure cep.not_found', async () => {
        mswServer.use(lookupCepNotFound(BASE));

        const result = await gateway.lookup(Cep.of('99999999'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().codes()).toContain('cep.not_found');
    });

    it('503 → failure cep.lookup_unavailable', async () => {
        mswServer.use(lookupCepUnavailable(BASE));

        const result = await gateway.lookup(Cep.of('01001000'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().codes()).toContain('cep.lookup_unavailable');
    });
});
