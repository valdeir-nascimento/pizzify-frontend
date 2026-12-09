import { ProductionStatus } from './production-status';

export const ProductionLifecycle = {

    podeIniciar(status: ProductionStatus): boolean {
        return status === ProductionStatus.NA_FILA;
    },

    podeMarcarPronta(status: ProductionStatus): boolean {
        return status === ProductionStatus.NO_FORNO;
    },

    podeCancelar(status: ProductionStatus): boolean {
        return status === ProductionStatus.NA_FILA || status === ProductionStatus.NO_FORNO;
    },

    ehTerminal(status: ProductionStatus): boolean {
        return status === ProductionStatus.PRONTA || status === ProductionStatus.CANCELADA;
    },
};
