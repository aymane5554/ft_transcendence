import { Type, Transform } from 'class-transformer';
import { IsInt, IsOptional, Min, IsString, IsNotEmpty, IsNumber, IsBoolean, Matches } from 'class-validator';

export class Products_query_dto
{
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    page: number = 1;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    limit: number = 15;
}

export class products_dto
{
    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsNotEmpty()
    @IsString()
    form!: string;

    @IsOptional()
    @IsString()
    @Matches(/^[0-9]+ [a-zA-Z]+$/, {
        message: 'please enter a valid dosage value'
    })
    dosage?: string;

    @IsNotEmpty()
    @IsString()
    category!: string;

    @IsNotEmpty()
    @IsString()
    manufacturer!: string;

    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    ppm_price!: number;

    @IsOptional()
    @IsBoolean()
    is_reimbursable?: boolean = false;

    @IsOptional()
    @Transform(({ value }) => (value ? value.toString() : null))
    amm_number?: string | null;
    
    @IsOptional()
    @IsNumber()
    base_remboursement?: number | null;

    @IsOptional()
    @IsString()
    tableau?: string | null;
}
