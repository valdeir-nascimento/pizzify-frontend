import { NotificationError } from './notification-error';

export class Notification {
    private constructor(private readonly _errors: readonly NotificationError[]) {}

    static create(): Notification {
        return new Notification([]);
    }

    static empty(): Notification {
        return Notification.create();
    }

    static of(errors: readonly NotificationError[]): Notification {
        return new Notification([...errors]);
    }

    get errors(): readonly NotificationError[] {
        return this._errors;
    }

    hasErrors(): boolean {
        return this._errors.length > 0;
    }

    add(error: NotificationError): Notification {
        return new Notification([...this._errors, error]);
    }

    append(other: Notification): Notification {
        return new Notification([...this._errors, ...other._errors]);
    }

    byField(field: string): readonly NotificationError[] {
        return this._errors.filter((error) => error.field === field);
    }

    codes(): readonly string[] {
        return this._errors.map((error) => error.code);
    }
}
