import { IsString, IsNotEmpty, IsOptional, IsInt , Min, Max, IsBoolean, IsIn } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class list_product_dto {
    @IsString()
    @IsNotEmpty()
    product_id!: string;
    
    @IsInt()
    @IsNotEmpty()
    @Min(0)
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

    @IsOptional()
    @IsString()
    q?: string;

    @IsOptional()
    @Transform( ({value}) => {
        if (value == 'true') return true;
        if (value == 'false') return false;
        else return value;
    })
    @IsBoolean()
    instock?: boolean;

    @IsOptional()
    @Transform( ({value}) => {
        if (value == 'true') return true;
        if (value == 'false') return false;
        else return value;
    })
    @IsBoolean()
    unverfied?: boolean;

    @IsOptional()
    @IsIn(['name', 'manufacturer', 'category', 'ppm_price', 'updated_at'])
    sortby?: 'name'| 'manufacturer'| 'category'| 'ppm_price' | 'updated_at';

    @IsOptional()
    @IsIn(['asc', 'desc'])
    sortorder?: 'asc' | 'desc' = 'asc';
}

export class filters_query__dto
{
    @IsOptional()
    @IsString()
    q?: string;

    @IsOptional()
    @Transform( ({value}) => {
        if (value == 'true') return true;
        if (value == 'false') return false;
        else return value;
    })
    @IsBoolean()
    instock?: boolean;

    @IsOptional()
    @Transform( ({value}) => {
        if (value == 'true') return true;
        if (value == 'false') return false;
        else return value;
    })
    @IsBoolean()
    unverfied?: boolean;

    @IsOptional()
    @IsIn(['name', 'manufacturer', 'category', 'ppm_price', 'updated_at'])
    sortby?: 'name'| 'manufacturer'| 'category'| 'ppm_price' | 'updated_at';

    @IsOptional()
    @IsIn(['asc', 'desc'])
    sortorder?: 'asc' | 'desc' = 'asc';
}


export class UpdateListedProduct_dto
{
    @IsInt()
    @Min(0)
    quantity!: number;
}

export class exportdto
{
    @IsIn(['csv', 'xlsx'])
    @IsString()
    @IsNotEmpty()
    type!: 'csv' | 'xlsx';
}