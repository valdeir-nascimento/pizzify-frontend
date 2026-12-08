import { TestBed } from '@angular/core/testing';
import { Result } from '@core/result';
import { Example } from '../../domain/example';
import { ExampleGateway } from '../ports/example.gateway';
import { CreateExampleCommand } from '../create/create-example.command';
import { CreateExampleUseCase } from '../create/create-example.use-case';

class FakeGateway extends ExampleGateway {
    createdWith: Example | null = null;

    async findById(): Promise<Result<Example>> {
        return Result.success(Example.create('id-x', 'Qualquer'));
    }

    async create(example: Example): Promise<Result<Example>> {
        this.createdWith = example;
        return Result.success(example);
    }
}

describe('CreateExampleUseCase', () => {
    let useCase: CreateExampleUseCase;
    let gateway: FakeGateway;

    beforeEach(() => {
        gateway = new FakeGateway();
        TestBed.configureTestingModule({
            providers: [CreateExampleUseCase, { provide: ExampleGateway, useValue: gateway }],
        });
        useCase = TestBed.inject(CreateExampleUseCase);
    });

    it('cria com sucesso quando o comando é válido e projeta a view', async () => {
        const result = await useCase.execute(CreateExampleCommand.of('id-1', 'Margherita'));

        expect(result.isSuccess()).toBe(true);
        expect(result.value().name).toBe('Margherita');
        expect(gateway.createdWith?.name.value).toBe('Margherita');
    });

    it('falha por validação de domínio sem tocar na porta (nome curto)', async () => {
        const result = await useCase.execute(CreateExampleCommand.of('id-1', 'x'));

        expect(result.isFailure()).toBe(true);
        expect(result.notification().byField('name').length).toBe(1);
        expect(result.notification().codes()).toContain('example.name.invalid');
        expect(gateway.createdWith).toBeNull();
    });
});
