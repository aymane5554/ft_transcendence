import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional } from 'class-validator'
import { role } from '@prisma/client'

export class get_users_params_dto {
	@IsNotEmpty()
	@IsString()
	page?: string

	@IsOptional()
	@IsString()
	search?: string

	@IsString()
	@IsOptional()
	role? : role

	@IsString()
	@IsIn(['asc' , 'desc'])
	orderby?: string

	@IsString()
	@IsOptional()
	start_date?: string
	
	@IsString()
	@IsOptional()
	end_date?: string
}
