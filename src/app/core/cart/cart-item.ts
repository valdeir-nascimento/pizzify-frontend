/**
 * Item da cesta de compras. Mantido genérico (agnóstico de domínio) para viver no
 * core como seam entre a vitrine do cardápio (feature product) e o checkout
 * (feature order), sem que nenhuma feature importe a outra. Preço em reais.
 */
export interface CartItem {
    readonly productId: string;
    readonly productName: string;
    readonly unitPrice: number;
    readonly quantity: number;
}
