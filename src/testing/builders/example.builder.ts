import { Example } from '@features/_example/domain/example';
import { ExampleDto } from '@features/_example/infrastructure/example.dto';

/**
 * Test Data Builder do exemplo (`anExample().withName('...').build()`), convenção do
 * projeto para fixtures de domínio nos testes (espelha os builders do backend).
 */
export function anExample() {
    let id = 'id-1';
    let name = 'Margherita';
    let active = true;

    const builder = {
        withId(value: string) {
            id = value;
            return builder;
        },
        withName(value: string) {
            name = value;
            return builder;
        },
        inactive() {
            active = false;
            return builder;
        },
        build(): Example {
            return Example.restore(id, name, active);
        },
        buildDto(): ExampleDto {
            return { id, name, active };
        },
    };

    return builder;
}
