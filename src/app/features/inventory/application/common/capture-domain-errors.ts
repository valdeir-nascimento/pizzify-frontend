import { Notification, NotificationError, Result } from '@core/result';
import { AggregatedDomainError, DomainError } from '../../domain/domain-error';

/** Converte `DomainError`/`AggregatedDomainError` lançados numa fábrica em `Result.failure`. */
export function captureDomainErrors<T>(factory: () => T): Result<T> {
    try {
        return Result.success(factory());
    } catch (error) {
        if (error instanceof AggregatedDomainError) {
            let notification = Notification.create();
            for (const inner of error.errors) {
                notification = notification.add(
                    NotificationError.of(inner.code, inner.message, inner.field),
                );
            }
            return Result.failure<T>(notification);
        }
        if (error instanceof DomainError) {
            return Result.failure<T>(
                Notification.create().add(NotificationError.of(error.code, error.message, error.field)),
            );
        }
        throw error;
    }
}
