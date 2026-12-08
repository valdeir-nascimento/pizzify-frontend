import { Result } from '@core/result';
import { Example } from '../../domain/example';

/**
 * Porta de saída do domínio-exemplo (implementada na infraestrutura).
 * Classe abstrata = contrato + token de injeção (o adapter é vinculado na composição da feature).
 */
export abstract class ExampleGateway {
    abstract findById(id: string): Promise<Result<Example>>;
    abstract create(example: Example): Promise<Result<Example>>;
}
