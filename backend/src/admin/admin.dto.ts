import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional, IsEnum } from 'class-validator'
import { role } from '@prisma/client'

export class getUsersParamsDto {
	@IsNotEmpty()
	@IsString()
	page?: string

	@IsOptional()
	@IsString()
	search?: string

	@IsEnum(role)
	@IsOptional()
	role? : role

	@IsString()
	@IsIn(['asc' , 'desc'])
	orderby?: 'asc' | 'desc'

	@IsString()
	@IsOptional()
	startDate?: string
	
	@IsString()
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