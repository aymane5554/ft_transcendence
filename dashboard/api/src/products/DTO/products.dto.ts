import { IsString, IsNotEmpty, IsNumber, IsOptional, IsBoolean, MaxLength, IsInt } from 'class-validator';

export class CreateProductDto{
    @IsString()
    @IsNotEmpty()
    name!: string; 

    @IsString()
    @IsOptional()
    form?: string;

    @IsString()
    @IsOptional()
    dosage?: string;

    @IsString()
    @IsOptional()
    manufacturer?: string;

    @IsInt()
    @IsOptional()
    amm_number?: number; 

    @IsNumber()
    @IsNotEmpty()
    ppm_price!: number; 

    @IsString()
    @IsOptional()
    @MaxLength(1)
    tableau?: string;

    @IsBoolean()
    @IsOptional()
    is_reimbursable?: boolean;

    @IsString()
    @IsOptional()
    code_tarif_reference?: string;

    @IsNumber()
    @IsOptional()
    base_remboursement?: number;

    @IsString()
    @IsOptional()
    category?: string;
}