import { CustomerStatus } from '../../domain/customer-status';
import { StatusCodec } from '../status-codec';

describe('StatusCodec', () => {
    it('traduz ACTIVE/INACTIVE para o domínio e de volta', () => {
        expect(StatusCodec.toStatus('ACTIVE')).toBe(CustomerStatus.ATIVO);
        expect(StatusCodec.toStatus('INACTIVE')).toBe(CustomerStatus.INATIVO);
        expect(StatusCodec.toApiStatus(CustomerStatus.ATIVO)).toBe('ACTIVE');
        expect(StatusCodec.toApiStatus(CustomerStatus.INATIVO)).toBe('INACTIVE');
    });

    it('recusa um status desconhecido vindo da API', () => {
        expect(() => StatusCodec.toStatus('PENDING')).toThrow(/desconhecido/);
    });
});
