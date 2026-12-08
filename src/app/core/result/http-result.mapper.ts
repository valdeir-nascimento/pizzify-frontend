import { Notification } from './notification';
import { NotificationError } from './notification-error';

interface BackendErrorBody {
    readonly errors?: ReadonlyArray<{
        readonly code: string;
        readonly message: string;
        readonly field?: string;
    }>;
}

export function notificationFromError(status: number, body: unknown): Notification {
    const parsed = body as BackendErrorBody | null;
    if (parsed && Array.isArray(parsed.errors) && parsed.errors.length > 0) {
        return Notification.of(
            parsed.errors.map((error) =>
                NotificationError.of(error.code, error.message, error.field),
            ),
        );
    }
    return Notification.create().add(errorFromStatus(status));
}

function errorFromStatus(status: number): NotificationError {
    switch (status) {
        case 401:
            return NotificationError.of(
                'auth.unauthenticated',
                'Sua sessão expirou. Entre novamente.',
            );
        case 403:
            return NotificationError.of('auth.forbidden', 'Você não tem permissão para esta ação.');
        case 404:
            return NotificationError.of('resource.notFound', 'Recurso não encontrado.');
        case 0:
            return NotificationError.of(
                'network.unavailable',
                'Não foi possível conectar ao servidor.',
            );
        default:
            return status >= 500
                ? NotificationError.of(
                      'server.error',
                      'Ocorreu um erro no servidor. Tente novamente.',
                  )
                : NotificationError.of(
                      'request.invalid',
                      'Não foi possível concluir a solicitação.',
                  );
    }
}
