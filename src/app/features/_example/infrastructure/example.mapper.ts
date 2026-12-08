import { Example } from '../domain/example';
import { ExampleDto } from './example.dto';

/** Conversões DTO↔domínio (sem regra de negócio). */
export const ExampleMapper = {
    toDomain(dto: ExampleDto): Example {
        return Example.restore(dto.id, dto.name, dto.active);
    },

    toCreateBody(example: Example): Pick<ExampleDto, 'id' | 'name'> {
        return { id: example.id.value, name: example.name.value };
    },
};
