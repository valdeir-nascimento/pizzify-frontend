/**
 * Situação de um insumo a partir do saldo e do mínimo — regra de apresentação pura.
 * Fiel ao protótipo: abaixo do mínimo ou em ruptura (≤ 0) = "Repor já"; perto do mínimo
 * (< 1,5× o mínimo) = "Baixo"; senão "OK". O limiar 1,5× é só de exibição.
 */
export enum StockSituation {
    REPOR_JA = 'REPOR_JA',
    BAIXO = 'BAIXO',
    OK = 'OK',
}

const NEAR_FACTOR = 1.5;

export function situacao(saldo: number, minimo: number): StockSituation {
    if (saldo <= 0 || saldo < minimo) {
        return StockSituation.REPOR_JA;
    }
    if (minimo > 0 && saldo < minimo * NEAR_FACTOR) {
        return StockSituation.BAIXO;
    }
    return StockSituation.OK;
}
