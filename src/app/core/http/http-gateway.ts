import { HttpClient, HttpContext, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, TimeoutError, timeout } from 'rxjs';
import { ConfigStore } from '../config/config-store';
import { Notification, NotificationError, Result, notificationFromError } from '../result';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
    readonly params?: Record<string, string | number | boolean>;
    readonly headers?: Record<string, string>;
    readonly context?: HttpContext;
}

/**
 * Gateway HTTP base. Os adapters de infraestrutura o usam para transformar chamadas
 * em `Result<T>`, resolvendo a URL por `AppConfig.apiBaseUrl` e aplicando o timeout.
 * Nunca lança por falha de negócio; converte erros em `Result.failure(Notification)`.
 */
@Injectable({ providedIn: 'root' })
export class HttpGateway {
    private readonly http = inject(HttpClient);
    private readonly config = inject(ConfigStore);

    get<T>(path: string, options?: RequestOptions): Promise<Result<T>> {
        return this.request<T>('GET', path, undefined, options);
    }

    post<T>(path: string, body: unknown, options?: RequestOptions): Promise<Result<T>> {
        return this.request<T>('POST', path, body, options);
    }

    put<T>(path: string, body: unknown, options?: RequestOptions): Promise<Result<T>> {
        return this.request<T>('PUT', path, body, options);
    }

    patch<T>(path: string, body: unknown, options?: RequestOptions): Promise<Result<T>> {
        return this.request<T>('PATCH', path, body, options);
    }

    delete<T>(path: string, options?: RequestOptions): Promise<Result<T>> {
        return this.request<T>('DELETE', path, undefined, options);
    }

    private async request<T>(
        method: HttpMethod,
        path: string,
        body: unknown,
        options?: RequestOptions,
    ): Promise<Result<T>> {
        const cfg = this.config.get();
        const url = this.resolve(cfg.apiBaseUrl, path);

        try {
            const value = await firstValueFrom(
                this.http
                    .request<T>(method, url, {
                        body,
                        params: this.toParams(options?.params),
                        headers: options?.headers,
                        context: options?.context,
                        responseType: 'json',
                        observe: 'body',
                    })
                    .pipe(timeout(cfg.requestTimeoutMs)),
            );
            return Result.success<T>(value as T);
        } catch (error) {
            return Result.failure<T>(this.toNotification(error));
        }
    }

    private resolve(baseUrl: string, path: string): string {
        let base = baseUrl;
        while (base.endsWith('/')) {
            base = base.slice(0, -1);
        }
        const suffix = path.startsWith('/') ? path : `/${path}`;
        return `${base}${suffix}`;
    }

    private toParams(params?: Record<string, string | number | boolean>): HttpParams | undefined {
        if (!params) {
            return undefined;
        }
        let httpParams = new HttpParams();
        for (const [key, raw] of Object.entries(params)) {
            httpParams = httpParams.set(key, String(raw));
        }
        return httpParams;
    }

    private toNotification(error: unknown): Notification {
        if (error instanceof HttpErrorResponse) {
            return notificationFromError(error.status, error.error);
        }
        if (error instanceof TimeoutError) {
            return Notification.create().add(
                NotificationError.of(
                    'network.unavailable',
                    'Tempo de resposta excedido. Verifique sua conexão.',
                ),
            );
        }
        return Notification.create().add(
            NotificationError.of('request.invalid', 'Não foi possível concluir a solicitação.'),
        );
    }
}
