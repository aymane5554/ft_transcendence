import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional, IsEnum, IsUUID, IsBoolean, IsDecimal } from 'class-validator'
import { role, status } from '@prisma/client'

export class loginDto {
    @IsEmail({}, { message: 'email is invalid' })
    @IsNotEmpty({ message: 'email not provided' })
    email !: string

    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    password !: string
}

export class code2faDto {
    @Matches(/^[0-9]+$/, { message: 'code must contain numbers only' })
    @MinLength(6, { message: 'code must contain 6 numbers' })
    @MaxLength(6, { message: 'code must be 6 numbers' })
    @IsString({ message: 'code must be a string' })
    @IsNotEmpty({ message: 'code not provided' })
    code!: string
}

export class getUsersParamsDto {
	@IsString({ message: 'page must be a string' })
	@IsNotEmpty({ message: 'page must not be empty' })
	page?: string

	@IsString({ message: 'search must be a string' })
	@IsOptional()
	search?: string

	@IsEnum(role, { message: 'role must be an admin, client or pharmacy' })
	@IsOptional()
	role? : role

	@IsIn(['asc' , 'desc'], { message: 'order by should be asc or desc' })
	orderby?: 'asc' | 'desc'

	@IsString({ message: 'start date must be a string' })
	@IsOptional()
	startDate?: string

	@IsString({ message: 'end date must be a string' })
	@IsOptional()
	endDate?: string
}

export class deleteIdDto {
	@IsUUID('4', { message: 'id is not a valid UUID' })
	@IsNotEmpty({ message: 'id must not be empty' })
	id!: string
}

export class UpdateUserRoleDto {
	@IsUUID('4', { message: 'Id is not a valid UUID' })
	@IsNotEmpty({ message: 'Id must not be empty' })
	id!: string

	@IsIn(['client' , 'pharmacy'], { message: 'Role must be client or pharmacy' })
	@IsNotEmpty({ message: 'Role must not be empty' })
	role!: 'client' | 'pharmacy'
}

export class getPharmaciesParamsDto {
	@IsString({ message: 'page must be a string' })
	@IsNotEmpty({ message: 'page should not be empty' })
	page?: string

	@IsString({ message: 'search must be a string' })
	@IsOptional()
	search?: string

	@IsString({ message: 'city must be a string' })
	@IsOptional()
	city?: string

	@IsString({ message: 'region must be a string' })
	@IsOptional()
	region?: string

	@IsEnum(status, { message: 'role must be pending, accepted or rejected' })
	@IsOptional()
	status?: status

	@IsIn(['asc' , 'desc'], { message: 'order by should be asc or desc' })
	orderby?: 'asc' | 'desc'

	@IsString({ message: 'start date must be a string' })
	@IsOptional()
	startDate?: string

	@IsString({ message: 'end date must be a string' })
	@IsOptional()
	endDate?: string
}

export class deletePharmacyDto {
	@IsUUID('4', { message: 'id is not a valid UUID' })
	@IsNotEmpty({ message: 'id must not be empty' })
	id!: string
}

export class acceptRejectPharmacyDto {
	@IsEnum(status, { message: 'status must accepted, rejected or pending' })
	@IsNotEmpty({ message: 'status must not be empty' })
	status!: status

	@IsUUID('4', { message: 'ph_id is not a valid UUID' })
	@IsNotEmpty({ message: 'ph_id must not be empty' })
	ph_id!: string

    @IsEmail({}, { message: 'email is invalid' })
    @IsNotEmpty({ message: 'email not provided' })
    email !: string

	@IsString({ message: 'message must be a string' })
	@IsOptional()
	message?: string
}

export class getAdminsDto {
    @IsIn(['admin', 'superadmin'], { message: 'role must be admin or superadmin' })
    @IsOptional()
    role?: 'admin' | 'superadmin'
}

export class addAdminDto {
    @Matches(/^[a-zA-Z\s]+$/, {message: 'first name must only contain letters or space' })
    @MaxLength(20, { message: 'first name must not be more that 20 chracters' })
    @IsString({ message: 'first name must be a string' })
    @IsNotEmpty({ message: 'first name not provided' })
    firstName!: string

    @Matches(/^[a-zA-Z\s]+$/, { message: 'first name must only contain letters or space' })
    @MaxLength(20, { message: 'last name must not be more that 20 chracters' })
    @IsString({ message: 'last name must be a string' })
    @IsNotEmpty({ message: 'last name not provided' })
    lastName!: string

    @IsEmail({}, { message: 'email is invalid' })
    @IsNotEmpty({ message: 'email not provided' })
    email!: string

    @Matches(/^[0-9]+$/, { message: 'phone number must contain numbers only' })
    @MinLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @MaxLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @IsString({ message: 'phone number must be a string' })
    @IsNotEmpty({ message: 'phone number not provided' })
    phone_number!: string

    @IsString({ message: 'region must be a string' })
    @IsNotEmpty({ message: 'region not provided' })
    region!: string

    @IsString({ message: 'city must be a string' })
    @IsNotEmpty({ message: 'city not provided' })
    city!: string

    @Matches(/(?=.*[a-z])/, { message: 'password must contain at least 1 lowercase letter' })
    @Matches(/(?=.*[A-Z])/, { message: 'password must contain at least 1 uppercase letter' })
    @Matches(/(?=.*\d)/, { message: 'password must contain at least 1 number' })
    @Matches(/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/, { message: 'password must contain at least 1 special character' })
    @MinLength(8, { message: 'password must be at least 8 characters' })
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    password!: string
}

export class UpdateAdminEmailDto {
    @IsEmail({}, { message: 'email is invalid' })
    @IsNotEmpty({ message: 'email not provided' })
    updatedEmail!: string

    @Matches(/(?=.*[a-z])/, { message: 'password must contain at least 1 lowercase letter' })
    @Matches(/(?=.*[A-Z])/, { message: 'password must contain at least 1 uppercase letter' })
    @Matches(/(?=.*\d)/, { message: 'password must contain at least 1 number' })
    @Matches(/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/, { message: 'password must contain at least 1 special character' })
    @MinLength(8, { message: 'password must be at least 8 characters' })
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    updatedEmailPassword!: string
}

export class updateAdminPasswordDto {
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    currentPassword!: string

    @Matches(/(?=.*[a-z])/, { message: 'password must contain at least 1 lowercase letter' })
    @Matches(/(?=.*[A-Z])/, { message: 'password must contain at least 1 uppercase letter' })
    @Matches(/(?=.*\d)/, { message: 'password must contain at least 1 number' })
    @Matches(/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/, { message: 'password must contain at least 1 special character' })
    @MinLength(8, { message: 'password must be at least 8 characters' })
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    newPassword!: string
}

export class getProductsParamsDto {
	@IsString({ message: 'page must be a string' })
	@IsNotEmpty({ message: 'page should not be empty' })
	page?: string

	@IsString({ message: 'search must be a string' })
	@IsOptional()
	search?: string

    @IsIn(['Yes', 'No'], { message: 'verify must be Yes or No' })
    @IsOptional()
    verify?: string

    @IsIn(['Yes', 'No'], { message: 'is reimbursable must be Yes or No' })
    @IsOptional()
    isReimbursable?: string

    @IsDecimal({ decimal_digits: '0,2' }, { message: 'start price must be a number with at most 2 decimals' })
    @IsOptional()
    ppmStartPrice?: string

    @IsDecimal({ decimal_digits: '0,2' }, { message: 'end price must be a number with at most 2 decimals' })
    @IsOptional()
    ppmEndPrice?: number
}

export class verifyRejectProductDto {
	@IsNotEmpty({ message: 'status must not be empty' })
	verify!: boolean

	@IsUUID('4', { message: 'pr_id is not a valid UUID' })
	@IsNotEmpty({ message: 'pr_id must not be empty' })
	pr_id!: string
}

export class PeriodStockAnalyticsDto {
    @IsIn(['week', 'month', 'year'])
    period!: 'week' | 'month' | 'year'

    @IsBoolean({ message: 'in stock must be a boolean' })
    inStock!: boolean
}

export class CitiesAnalyticsDto {
    @IsString({ message: 'region must be a string' })
    region!: string
}