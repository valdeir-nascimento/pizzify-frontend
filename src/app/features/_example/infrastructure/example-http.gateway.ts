import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { Example } from '../domain/example';
import { ExampleGateway } from '../application/ports/example.gateway';
import { ExampleDto } from './example.dto';
import { ExampleMapper } from './example.mapper';

/** Adapter HTTP do exemplo: implementa a porta usando o gateway base. Sem regra de negócio. */
@Injectable()
export class ExampleHttpGateway extends ExampleGateway {
    private readonly http = inject(HttpGateway);

    override async findById(id: string): Promise<Result<Example>> {
        const result = await this.http.get<ExampleDto>(`/examples/${id}`);
        return result.map(ExampleMapper.toDomain);
    }

    override async create(example: Example): Promise<Result<Example>> {
        const result = await this.http.post<ExampleDto>(
            '/examples',
            ExampleMapper.toCreateBody(example),
        );
        return result.map(ExampleMapper.toDomain);
    }
}
