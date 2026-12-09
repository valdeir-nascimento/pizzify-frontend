import { MovementType } from '../domain/movement-type';

const API_TO_TYPE: Readonly<Record<string, MovementType>> = {
    ENTRY: MovementType.ENTRADA,
    ISSUE: MovementType.SAIDA,
    ADJUSTMENT: MovementType.AJUSTE,
    LOSS: MovementType.PERDA,
};

const TYPE_TO_API: Readonly<Record<MovementType, string>> = {
    [MovementType.ENTRADA]: 'ENTRY',
    [MovementType.SAIDA]: 'ISSUE',
    [MovementType.AJUSTE]: 'ADJUSTMENT',
    [MovementType.PERDA]: 'LOSS',
};

export const MovementTypeCodec = {
    toType(apiCode: string): MovementType {
        const type = API_TO_TYPE[apiCode];
        if (!type) {
            throw new Error(`Tipo de movimentação desconhecido vindo da API: ${apiCode}`);
        }
        return type;
    },

    toApiType(type: MovementType): string {
        return TYPE_TO_API[type];
    },
};
