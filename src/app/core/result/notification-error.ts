export class NotificationError {
    private constructor(
        readonly code: string,
        readonly message: string,
        readonly field?: string,
    ) {}

    static of(code: string, message: string, field?: string): NotificationError {
        return new NotificationError(code, message, field);
    }
}
