import { Notification, NotificationError, Result } from '@core/result';
import { DomainError } from '../../domain/domain-error';

/**
 * Traduz, na borda da aplicação, a violação de invariante do domínio
 * (`DomainError`) para `Result.failure(Notification)` — mantendo o domínio
 * livre de `Result` e o caso de uso livre de `try/catch` espalhado.
 * Erros que não são de domínio são reerguidos (erro de programação).
 */
export function captureDomainErrors<T>(factory: () => T): Result<T> {
    try {
        return Result.success(factory());
    } catch (error) {
        if (error instanceof DomainError) {
            return Result.failure<T>(
                Notification.create().add(
                    NotificationError.of(error.code, error.message, error.field),
                ),
            );
        }
        throw error;
    }
}
