import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional, IsEnum } from 'class-validator'
import { role } from '@prisma/client'

export class getUsersParamsDto {
	@IsNotEmpty({ message: 'page should not be empty' })
	@IsString({ message: 'page should be a string' })
	page?: string

	@IsOptional()
	@IsString({ message: 'search should be a string' })
	search?: string

	@IsEnum(role, { message: 'role should be an admin, client or pharmacy' })
	@IsOptional()
	role? : role

	@IsString({ message: 'orderby should be a string' })
	@IsIn(['asc' , 'desc'], { message: 'order by should be asc or desc' })
	orderby?: 'asc' | 'desc'

	@IsString({ message: 'start date should be a string' })
	@IsOptional()
	startDate?: string

	@IsString({ message: 'end date should be a string' })
	@IsOptional()
	endDate?: string
}

export class loginDto {
    @IsString({ message: 'email must be a string' })
    @IsNotEmpty({ message: 'email not provided' })
    @IsEmail({}, { message: 'email is invalid' })
    email !: string

    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    password !: string
}

export class code2faDto {
    @IsString({ message: 'code must be a string' })
    @IsNotEmpty({ message: 'code not provided' })
    @Matches(/^[0-9]+$/, { message: 'code must contain numbers only' })
    @MinLength(6, { message: 'code must contain 6 numbers' })
    @MaxLength(6, { message: 'code must be 6 numbers' })
    code!: string
}

export class getPharmaciesParamsDto {
	@IsNotEmpty({ message: 'page should not be empty' })
	@IsString({ message: 'page should be a string' })
	page?: string

	@IsOptional()
	@IsString({ message: 'search should be a string' })
	search?: string

	@IsOptional()
	@IsString({ message: 'city should be a string' })
	city?: string

	@IsOptional()
	@IsString({ message: 'region should be a string' })
	region?: string

	@IsString({ message: 'orderby should be a string' })
	@IsIn(['asc' , 'desc'], { message: 'order by should be asc or desc' })
	orderby?: 'asc' | 'desc'

	@IsString({ message: 'start date should be a string' })
	@IsOptional()
	startDate?: string

	@IsString({ message: 'end date should be a string' })
	@IsOptional()
	endDate?: string
}