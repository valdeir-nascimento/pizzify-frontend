import { DeliveryType } from '../domain/delivery-type';

const API_TO_TYPE: Readonly<Record<string, DeliveryType>> = {
    DELIVERY: DeliveryType.ENTREGA,
    PICKUP: DeliveryType.RETIRADA,
};

const TYPE_TO_API: Readonly<Record<DeliveryType, string>> = {
    [DeliveryType.ENTREGA]: 'DELIVERY',
    [DeliveryType.RETIRADA]: 'PICKUP',
};

export const DeliveryTypeCodec = {
    toType(apiCode: string): DeliveryType {
        const type = API_TO_TYPE[apiCode];
        if (!type) {
            throw new Error(`Tipo de entrega desconhecido vindo da API: ${apiCode}`);
        }
        return type;
    },

    toApiType(type: DeliveryType): string {
        return TYPE_TO_API[type];
    },
};
