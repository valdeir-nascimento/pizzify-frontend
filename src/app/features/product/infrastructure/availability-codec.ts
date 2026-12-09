import { ProductAvailability } from '../domain/product-availability';

const API_TO_AVAILABILITY: Readonly<Record<string, ProductAvailability>> = {
    AVAILABLE: ProductAvailability.DISPONIVEL,
    UNAVAILABLE: ProductAvailability.INDISPONIVEL,
};

const AVAILABILITY_TO_API: Readonly<Record<ProductAvailability, string>> = {
    [ProductAvailability.DISPONIVEL]: 'AVAILABLE',
    [ProductAvailability.INDISPONIVEL]: 'UNAVAILABLE',
};

export const AvailabilityCodec = {
    toAvailability(apiCode: string): ProductAvailability {
        const availability = API_TO_AVAILABILITY[apiCode];
        if (!availability) {
            throw new Error(`Disponibilidade desconhecida vinda da API: ${apiCode}`);
        }
        return availability;
    },

    toApiAvailability(availability: ProductAvailability): string {
        return AVAILABILITY_TO_API[availability];
    },
};
