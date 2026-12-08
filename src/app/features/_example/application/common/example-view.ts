import { Example } from '../../domain/example';

export interface ExampleView {
    readonly id: string;
    readonly name: string;
    readonly active: boolean;
}

export function toExampleView(example: Example): ExampleView {
    return {
        id: example.id.value,
        name: example.name.value,
        active: example.active,
    };
}
