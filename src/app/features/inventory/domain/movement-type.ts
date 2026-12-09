/** Tipo de movimentação de estoque (valores em PT; a borda traduz de/para a API). */
export enum MovementType {
    ENTRADA = 'ENTRADA',
    SAIDA = 'SAIDA',
    AJUSTE = 'AJUSTE',
    PERDA = 'PERDA',
}

/** Tipos permitidos numa movimentação de delta (o ajuste tem endpoint próprio). */
export const DELTA_MOVEMENT_TYPES: readonly MovementType[] = [
    MovementType.ENTRADA,
    MovementType.SAIDA,
    MovementType.PERDA,
];

/** Sinal de exibição do valor conforme o tipo: entrada soma, saída/perda subtraem, ajuste acerta. */
export function movementSign(type: MovementType): '+' | '-' | '' {
    switch (type) {
        case MovementType.ENTRADA:
            return '+';
        case MovementType.SAIDA:
        case MovementType.PERDA:
            return '-';
        default:
            return '';
    }
}
