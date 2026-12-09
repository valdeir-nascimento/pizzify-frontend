export interface CategoryResponseDto {
    readonly id: string;
    readonly name: string;
    readonly status: string;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface CreateCategoryRequestDto {
    readonly name: string;
}

export type UpdateCategoryRequestDto = CreateCategoryRequestDto;

export interface CategoryPageDto {
    readonly content: readonly CategoryResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface ProductResponseDto {
    readonly id: string;
    readonly name: string;
    readonly description: string | null;
    readonly categoryId: string;
    readonly price: number;
    readonly availability: string;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface CreateProductRequestDto {
    readonly name: string;
    readonly description?: string;
    readonly categoryId: string;
    readonly price: number;
}

export type UpdateProductRequestDto = CreateProductRequestDto;

export interface ProductPageDto {
    readonly content: readonly ProductResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
