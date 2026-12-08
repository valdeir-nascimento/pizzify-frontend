import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
    handleError(error: unknown): void {
        // Log técnico para diagnóstico.
        console.error('[Pizzify] Erro inesperado:', error);
        // Mensagem amigável (telemetria/observabilidade futura pode consumi-la).
        console.warn('Ocorreu um erro inesperado. A equipe foi notificada. Tente novamente.');
    }
}
