import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";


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
    is_reimbursable?: boolean;

    @IsOptional()
    @IsNumber()
    amm_number?: number | null;
    
    @IsOptional()
    @IsNumber()
    base_remboursement?: number | null;

    @IsOptional()
    @IsString()
    tableau?: string | null;
}