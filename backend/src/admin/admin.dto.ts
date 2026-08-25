import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional, IsEnum } from 'class-validator'
import { role } from '@prisma/client'

export class get_users_params_dto {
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

	// @IsString()
	// @IsOptional()
	// start_date?: string
	
	// @IsString()
	// @IsOptional()
	// end_date?: string
}
