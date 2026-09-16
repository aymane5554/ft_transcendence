import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional, IsEnum, IsNumber, IsUUID } from 'class-validator'
import { role, status } from '@prisma/client'

export class getUsersParamsDto {
	@IsNotEmpty({ message: 'page must not be empty' })
	@IsString({ message: 'page must be a string' })
	page?: string

	@IsOptional()
	@IsString({ message: 'search must be a string' })
	search?: string

	@IsEnum(role, { message: 'role must be an admin, client or pharmacy' })
	@IsOptional()
	role? : role

	@IsString({ message: 'orderby must be a string' })
	@IsIn(['asc' , 'desc'], { message: 'order by should be asc or desc' })
	orderby?: 'asc' | 'desc'

	@IsString({ message: 'start date must be a string' })
	@IsOptional()
	startDate?: string

	@IsString({ message: 'end date must be a string' })
	@IsOptional()
	endDate?: string
}

export class deleteUserDto {
	@IsUUID('4', { message: 'id is not a valid UUID' })
	@IsNotEmpty({ message: 'id must not be empty' })
	id!: string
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
	@IsString({ message: 'page must be a string' })
	page?: string

	@IsOptional()
	@IsString({ message: 'search must be a string' })
	search?: string

	@IsOptional()
	@IsString({ message: 'city must be a string' })
	city?: string

	@IsOptional()
	@IsString({ message: 'region must be a string' })
	region?: string

	@IsEnum(status, { message: 'role must be pending, accepted or rejected' })
	@IsOptional()
	status?: status

	@IsString({ message: 'orderby must be a string' })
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
	@IsNotEmpty({ message: 'status must not be empty' })
	@IsEnum(status, { message: 'status must accepted, rejected or pending' })
	status!: status

	@IsNotEmpty({ message: 'ph_id must not be empty' })
	@IsUUID('4', { message: 'ph_id is not a valid UUID' })
	ph_id!: string

    @IsString({ message: 'email must be a string' })
    @IsNotEmpty({ message: 'email not provided' })
    @IsEmail({}, { message: 'email is invalid' })
    email !: string

	@IsString({ message: 'message must be a string' })
	@IsOptional()
	message?: string
}

export class CreatePharmacyDto {
  @IsString()
  name!: string;

  @IsString()
  @Matches(/^[0-9+ ]{9,15}$/, { message: 'invalid phone format' })
  phone!: string;

  @IsOptional()
  @IsString()
  inpe?: string;

  @IsOptional()
  @IsString()
  rc?: string;

  @IsOptional()
  @IsString()
  patente?: string;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsString()
  region?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsUUID()
  user_id?: string; // owner, if linked at registration time
}