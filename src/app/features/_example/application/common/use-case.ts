import { Result } from '@core/result';

/** Marcadores CQRS (escrita x leitura), espelhando o backend. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface Command {}
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface Query {}

/** Ponto de entrada único de um caso de uso: `execute()` → `Result<T>`. */
export interface UseCase<Input, Output> {
    execute(input: Input): Promise<Result<Output>>;
}
