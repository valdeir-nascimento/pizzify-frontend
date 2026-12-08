/** Forma de transporte da API para o exemplo (isola a app da forma do backend). */
export interface ExampleDto {
    readonly id: string;
    readonly name: string;
    readonly active: boolean;
}
