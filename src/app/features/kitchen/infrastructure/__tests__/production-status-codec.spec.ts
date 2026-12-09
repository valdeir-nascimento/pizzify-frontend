import { ProductionStatus } from '../../domain/production-status';
import { ProductionStatusCodec } from '../production-status-codec';

describe('ProductionStatusCodec', () => {
    it('traduz EN → PT', () => {
        expect(ProductionStatusCodec.toStatus('QUEUED')).toBe(ProductionStatus.NA_FILA);
        expect(ProductionStatusCodec.toStatus('IN_PROGRESS')).toBe(ProductionStatus.NO_FORNO);
        expect(ProductionStatusCodec.toStatus('READY')).toBe(ProductionStatus.PRONTA);
        expect(ProductionStatusCodec.toStatus('CANCELLED')).toBe(ProductionStatus.CANCELADA);
    });

    it('traduz PT → EN', () => {
        expect(ProductionStatusCodec.toApiStatus(ProductionStatus.NA_FILA)).toBe('QUEUED');
        expect(ProductionStatusCodec.toApiStatus(ProductionStatus.NO_FORNO)).toBe('IN_PROGRESS');
        expect(ProductionStatusCodec.toApiStatus(ProductionStatus.PRONTA)).toBe('READY');
        expect(ProductionStatusCodec.toApiStatus(ProductionStatus.CANCELADA)).toBe('CANCELLED');
    });

    it('lança em valor desconhecido vindo da API', () => {
        expect(() => ProductionStatusCodec.toStatus('WUT')).toThrow(/desconhecido/);
    });
});
