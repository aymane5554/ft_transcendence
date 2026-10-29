import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional, IsEnum, IsUUID, IsBoolean, IsDecimal, IsDateString } from 'class-validator'
import { role, status } from '@prisma/client'

export class loginDto {
    @IsEmail({}, { message: 'Email is invalid' })
    @IsNotEmpty({ message: 'Email is required' })
    email!: string

    @IsString({ message: 'Password must be a string' })
    @IsNotEmpty({ message: 'Password is required' })
    password!: string
}

export class code2faDto {
    @Matches(/^[0-9]+$/, { message: 'Code must contain digits only' })
    @MinLength(6, { message: 'Code must be at least 6 digits long' })
    @MaxLength(6, { message: 'Code must not exceed 6 digits' })
    @IsString({ message: 'Code must be a string' })
    @IsNotEmpty({ message: 'Code is required' })
    code!: string
}

export class getUsersParamsDto {
    @IsString({ message: 'Page must be a string' })
    @IsNotEmpty({ message: 'Page must not be empty' })
    page?: string

    @IsString({ message: 'Search must be a string' })
    @IsOptional()
    search?: string

    @IsEnum(role, { message: 'Role must be admin, client, or pharmacy' })
    @IsOptional()
    role?: role

    @IsIn(['asc', 'desc'], { message: 'Orderby must be either asc or desc' })
    orderby?: 'asc' | 'desc'

    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string
}

export class deleteIdDto {
    @IsUUID('4', { message: 'Id must be a valid UUID' })
    @IsNotEmpty({ message: 'Id must not be empty' })
    id!: string
}

export class UpdateUserRoleDto {
    @IsUUID('4', { message: 'Id must be a valid UUID' })
    @IsNotEmpty({ message: 'Id must not be empty' })
    id!: string

    @IsIn(['client', 'pharmacy'], { message: 'Role must be client or pharmacy' })
    @IsNotEmpty({ message: 'Role must not be empty' })
    role!: 'client' | 'pharmacy'
}

export class getPharmaciesParamsDto {
    @IsString({ message: 'Page must be a string' })
    @IsNotEmpty({ message: 'Page must not be empty' })
    page?: string

    @IsString({ message: 'Search must be a string' })
    @IsOptional()
    search?: string

    @IsString({ message: 'City must be a string' })
    @IsOptional()
    city?: string

    @IsString({ message: 'Region must be a string' })
    @IsOptional()
    region?: string

    @IsEnum(status, { message: 'Status must be pending, accepted, or rejected' })
    @IsOptional()
    status?: status

    @IsIn(['asc', 'desc'], { message: 'Orderby must be either asc or desc' })
    orderby?: 'asc' | 'desc'

    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string
}

export class deletePharmacyDto {
    @IsUUID('4', { message: 'Id must be a valid UUID' })
    @IsNotEmpty({ message: 'Id must not be empty' })
    id!: string
}

export class acceptRejectPharmacyDto {
    @IsEnum(status, { message: 'Status must be accepted, rejected, or pending' })
    @IsNotEmpty({ message: 'Status must not be empty' })
    status!: status

    @IsUUID('4', { message: 'Ph_id must be a valid UUID' })
    @IsNotEmpty({ message: 'Ph_id must not be empty' })
    ph_id!: string

    @IsEmail({}, { message: 'Email is invalid' })
    @IsNotEmpty({ message: 'Email is required' })
    email!: string

    @IsString({ message: 'Message must be a string' })
    @IsOptional()
    message?: string
}

export class getAdminsDto {
    @IsIn(['admin', 'superadmin'], { message: 'Role must be admin or superadmin' })
    @IsOptional()
    role?: 'admin' | 'superadmin'
}

export class addAdminDto {
    @Matches(/^[a-zA-Z\s]+$/, { message: 'First name must contain only letters and spaces' })
    @MaxLength(20, { message: 'First name must not exceed 20 characters' })
    @IsString({ message: 'First name must be a string' })
    @IsNotEmpty({ message: 'First name is required' })
    firstName!: string

    @Matches(/^[a-zA-Z\s]+$/, { message: 'Last name must contain only letters and spaces' })
    @MaxLength(20, { message: 'Last name must not exceed 20 characters' })
    @IsString({ message: 'Last name must be a string' })
    @IsNotEmpty({ message: 'Last name is required' })
    lastName!: string

    @IsEmail({}, { message: 'Email is invalid' })
    @IsNotEmpty({ message: 'Email is required' })
    email!: string

    @Matches(/^[0-9]+$/, { message: 'Phone number must contain digits only' })
    @MinLength(10, { message: 'Phone number must be at least 10 digits long' })
    @MaxLength(10, { message: 'Phone number must not exceed 10 digits' })
    @IsString({ message: 'Phone number must be a string' })
    @IsNotEmpty({ message: 'Phone number is required' })
    phone_number!: string

    @IsString({ message: 'Region must be a string' })
    @IsNotEmpty({ message: 'Region is required' })
    region!: string

    @IsString({ message: 'City must be a string' })
    @IsNotEmpty({ message: 'City is required' })
    city!: string

    @Matches(/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/, { message: 'Password must contain at least 1 special character' })
    @Matches(/(?=.*\d)/, { message: 'Password must contain at least 1 number' })
    @Matches(/(?=.*[A-Z])/, { message: 'Password must contain at least 1 uppercase letter' })
    @Matches(/(?=.*[a-z])/, { message: 'Password must contain at least 1 lowercase letter' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @IsString({ message: 'Password must be a string' })
    @IsNotEmpty({ message: 'Password is required' })
    password!: string
}

export class UpdateAdminEmailDto {
    @IsEmail({}, { message: 'Email is invalid' })
    @IsNotEmpty({ message: 'Email is required' })
    updatedEmail!: string

    @Matches(/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/, { message: 'Password must contain at least 1 special character' })
    @Matches(/(?=.*\d)/, { message: 'Password must contain at least 1 number' })
    @Matches(/(?=.*[A-Z])/, { message: 'Password must contain at least 1 uppercase letter' })
    @Matches(/(?=.*[a-z])/, { message: 'Password must contain at least 1 lowercase letter' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @IsString({ message: 'Password must be a string' })
    @IsNotEmpty({ message: 'Password is required' })
    updatedEmailPassword!: string
}

export class updateAdminPasswordDto {
    @IsString({ message: 'Current password must be a string' })
    @IsNotEmpty({ message: 'Current password is required' })
    currentPassword!: string

    @Matches(/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/, { message: 'Password must contain at least 1 special character' })
    @Matches(/(?=.*\d)/, { message: 'Password must contain at least 1 number' })
    @Matches(/(?=.*[A-Z])/, { message: 'Password must contain at least 1 uppercase letter' })
    @Matches(/(?=.*[a-z])/, { message: 'Password must contain at least 1 lowercase letter' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @IsString({ message: 'Password must be a string' })
    @IsNotEmpty({ message: 'Password is required' })
    newPassword!: string
}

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

export class PeriodStockAnalyticsDto {
    @IsIn(['week', 'month', 'year'], { message: 'Period must be week, month, or year' })
    period!: 'week' | 'month' | 'year'

    @IsBoolean({ message: 'InStock must be a boolean' })
    inStock!: boolean
}

export class CitiesAnalyticsDto {
    @IsString({ message: 'Region must be a string' })
    @IsNotEmpty({ message: 'Region is required' })
    region!: string
}