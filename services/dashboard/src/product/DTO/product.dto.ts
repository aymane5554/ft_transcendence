import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Min } from "class-validator";
import { Transform } from 'class-transformer';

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
    @Matches(/^[0-9]+(?:\.[0-9]+)?$/)
    @Min(0)
    ppm_price!: number;

    @IsOptional()
    @IsBoolean()
    is_reimbursable?: boolean = false;

    @IsOptional()
    @Transform(({ value }) => (value ? value.toString() : null))
    @IsString()
    amm_number?: string | null;
    
    @IsOptional()
    @IsNumber()
    base_remboursement?: number | null;

    @IsOptional()
    @IsString()
    tableau?: string | null;
}

