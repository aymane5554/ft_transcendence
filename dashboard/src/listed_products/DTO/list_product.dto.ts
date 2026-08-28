import { IsString, IsNotEmpty, IsOptional, IsInt , Min, Max, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class list_product_dto {
    @IsString()
    @IsNotEmpty()
    product_id!: string;

    @IsString()
    @IsNotEmpty()
    ph_id!: string;
    
    @IsInt()
    @IsNotEmpty()
    quantity!: number;
}

export class table_product_query__dto
{
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    page: number = 1;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(3)
    @Max(100)
    limit: number = 3;
}

// export class table_product_query_param
// {
//     @IsUUID('4', { message: 'The provided ID must be a valid UUID version 4' })
//     id!: string;
// }

export class UpdateListedProduct_dto
{
    @IsInt()
    @Min(0)
    quantity!: number;
}