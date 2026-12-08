import { Notification } from './notification';

export class Result<T> {
    private constructor(
        private readonly _success: boolean,
        private readonly _value: T | undefined,
        private readonly _notification: Notification | undefined,
    ) {}

    static success<T>(value: T): Result<T> {
        return new Result<T>(true, value, undefined);
    }

    static successVoid(): Result<void> {
        return new Result<void>(true, undefined, undefined);
    }

    static failure<T>(notification: Notification): Result<T> {
        if (!notification.hasErrors()) {
            throw new Error('Result.failure requer uma Notification com ao menos um erro.');
        }
        return new Result<T>(false, undefined, notification);
    }

    isSuccess(): boolean {
        return this._success;
    }

    isFailure(): boolean {
        return !this._success;
    }

    value(): T {
        if (!this._success) {
            throw new Error('Não há valor em um Result de falha.');
        }
        return this._value as T;
    }

    notification(): Notification {
        if (this._success) {
            throw new Error('Não há notification em um Result de sucesso.');
        }
        return this._notification as Notification;
    }

    map<U>(fn: (value: T) => U): Result<U> {
        return this._success
            ? Result.success(fn(this._value as T))
            : Result.failure<U>(this._notification as Notification);
    }

    fold<U>(onSuccess: (value: T) => U, onFailure: (notification: Notification) => U): U {
        return this._success
            ? onSuccess(this._value as T)
            : onFailure(this._notification as Notification);
    }
}
