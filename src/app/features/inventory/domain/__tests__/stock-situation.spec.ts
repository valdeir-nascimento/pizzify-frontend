import { describe, expect, it } from 'vitest';
import { StockSituation, situacao } from '../stock-situation';

describe('situacao', () => {
    it('REPOR_JA quando abaixo do mínimo', () => {
        expect(situacao(3, 5)).toBe(StockSituation.REPOR_JA);
    });

    it('REPOR_JA quando em ruptura (saldo ≤ 0), mesmo com mínimo 0', () => {
        expect(situacao(0, 0)).toBe(StockSituation.REPOR_JA);
        expect(situacao(-2, 10)).toBe(StockSituation.REPOR_JA);
    });

    it('BAIXO quando perto do mínimo (< 1,5×)', () => {
        expect(situacao(6, 5)).toBe(StockSituation.BAIXO);
    });

    it('OK quando folgado', () => {
        expect(situacao(20, 5)).toBe(StockSituation.OK);
    });

    it('sem faixa "baixo" quando mínimo é 0 e há saldo', () => {
        expect(situacao(1, 0)).toBe(StockSituation.OK);
    });
});
