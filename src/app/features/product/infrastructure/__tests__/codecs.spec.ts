import { CategoryStatusCodec } from '../category-status-codec';
import { AvailabilityCodec } from '../availability-codec';
import { CategoryStatus } from '../../domain/category-status';
import { ProductAvailability } from '../../domain/product-availability';

describe('CategoryStatusCodec', () => {
    it('traduz EN↔PT', () => {
        expect(CategoryStatusCodec.toStatus('ACTIVE')).toBe(CategoryStatus.ATIVA);
        expect(CategoryStatusCodec.toStatus('INACTIVE')).toBe(CategoryStatus.INATIVA);
        expect(CategoryStatusCodec.toApiStatus(CategoryStatus.ATIVA)).toBe('ACTIVE');
    });

    it('lança para código desconhecido', () => {
        expect(() => CategoryStatusCodec.toStatus('WUT')).toThrow();
    });
});

describe('AvailabilityCodec', () => {
    it('traduz EN↔PT', () => {
        expect(AvailabilityCodec.toAvailability('AVAILABLE')).toBe(ProductAvailability.DISPONIVEL);
        expect(AvailabilityCodec.toAvailability('UNAVAILABLE')).toBe(ProductAvailability.INDISPONIVEL);
        expect(AvailabilityCodec.toApiAvailability(ProductAvailability.INDISPONIVEL)).toBe('UNAVAILABLE');
    });
});
