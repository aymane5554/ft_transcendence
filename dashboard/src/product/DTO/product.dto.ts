import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Min } from "class-validator";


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
    @IsNumber()
    amm_number?: number | null;
    
    @IsOptional()
    @IsNumber()
    base_remboursement?: number | null;

    @IsOptional()
    @IsString()
    tableau?: string | null;
}