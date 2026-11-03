import { IsString, IsNotEmpty, Matches, IsIn, IsOptional, IsUUID, IsBoolean, IsDecimal } from 'class-validator'

export class getProductsParamsDto {
    @IsString({ message: 'Page must be a string' })
    @IsNotEmpty({ message: 'Page must not be empty' })
    page?: string

    @IsString({ message: 'Search must be a string' })
    @IsOptional()
    search?: string

    @IsIn(['Yes', 'No'], { message: 'Verify must be either Yes or No' })
    @IsOptional()
    verify?: string

    @IsIn(['Yes', 'No'], { message: 'IsReimbursable must be either Yes or No' })
    @IsOptional()
    isReimbursable?: string

    @IsDecimal({ decimal_digits: '0,2' }, { message: 'Start price must have at most 2 decimal places' })
    @IsOptional()
    ppmStartPrice?: string

    @IsDecimal({ decimal_digits: '0,2' }, { message: 'End price must have at most 2 decimal places' })
    @IsOptional()
    ppmEndPrice?: string
}

export class AddProductDto {
    @IsString({ message: 'Name must be a string' })
    @IsNotEmpty({ message: 'Name must not be empty' })
    name!: string

    @IsString({ message: 'Form must be a string' })
    @IsNotEmpty({ message: 'Form must not be empty' })
    form!: string

    @Matches(/^[0-9]+ [a-zA-Z]+$/, {
        message: 'please enter a valid dosage value'
    })
    @IsString({ message: 'Dosage must be a string' })
    @IsOptional()
    dosage?: string

    @IsString({ message: 'Category must be a string' })
    @IsNotEmpty({ message: 'Category must not be empty' })
    category!: string

    @IsString({ message: 'Manufacturer must be a string' })
    @IsNotEmpty({ message: 'Manufacturer must not be empty' })
    manufacturer!: string

    @IsString({ message: 'Amm number must be a string' })
    @IsOptional()
    amm_number?: string

    @IsIn(['A', 'B', 'C'], { message: 'Tableau must be A or B or C' })
    @IsOptional()
    tableau?: string

    @IsDecimal({ decimal_digits: '0,2' }, { message: 'price must have at most 2 decimal places' })
    @IsNotEmpty({ message: 'Price must not be empty' })
    price!: string

    @IsBoolean()
    @IsNotEmpty({ message: 'Reimbursable must not be empty' })
    reimbursable!: boolean

    @IsDecimal({ decimal_digits: '0,2' }, { message: 'Base reimbursement must have at most 2 decimal places' })
    @IsOptional()
    base_reimbursement?: string
}

export class verifyRejectProductDto {
    @IsBoolean({ message: 'Verify must be a boolean' })
    @IsNotEmpty({ message: 'Verify must not be empty' })
    verify!: boolean

    @IsUUID('4', { message: 'Pr_id must be a valid UUID' })
    @IsNotEmpty({ message: 'Pr_id must not be empty' })
    pr_id!: string
}