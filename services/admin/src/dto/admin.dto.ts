import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn, IsOptional, IsEnum, IsNumber, IsUUID, IsBoolean, IsInt, Min, Length, IsDecimal } from 'class-validator'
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

export class deleteIdDto {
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

export class addAdminDto {
    @IsString({ message: 'first name must be a string' })
    @IsNotEmpty({ message: 'first name not provided' })
    @MaxLength(20, { message: 'first name must not be more that 20 chracters' })
    @Matches(/^[a-zA-Z\s]+$/, {message: 'first name must only contain letters or space' })
    firstName!: string

    @IsString({ message: 'last name must be a string' })
    @IsNotEmpty({ message: 'last name not provided' })
    @MaxLength(20, { message: 'last name must not be more that 20 chracters' })
    @Matches(/^[a-zA-Z\s]+$/, { message: 'first name must only contain letters or space' })
    lastName!: string

    @IsString({ message: 'email must be a string' })
    @IsNotEmpty({ message: 'email not provided' })
    @IsEmail({}, { message: 'email is invalid' })
    email!: string

    @IsString({ message: 'phone number must be a string' })
    @IsNotEmpty({ message: 'phone number not provided' })
    @MinLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @MaxLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @Matches(/^[0-9]+$/, { message: 'phone number must contain numbers only' })
    phone_number!: string

    @IsString({ message: 'region must be a string' })
    @IsNotEmpty({ message: 'region not provided' })
    region!: string

    @IsString({ message: 'city must be a string' })
    @IsNotEmpty({ message: 'city not provided' })
    city!: string

    @IsString({ message: 'role must be a string' })
    @IsNotEmpty({message: 'role is not selected'})
    @IsIn(['admin', 'superadmin'], { message: 'role should be client or pharmacie only' })
    role!: role

    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    // .* needs to be understanded
    password!: string
}

export class updateAdminEmailDto {
    @IsString({ message: 'email must be a string' })
    @IsNotEmpty({ message: 'email not provided' })
    @IsEmail({}, { message: 'email is invalid' })
    email!: string

    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    // .* needs to be understanded
    emailPassword!: string
}

export class updateAdminPasswordDto {
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    // .* needs to be understanded
    currentPassword!: string

    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    // .* needs to be understanded
    newPassword!: string
}

export class getProductsParamsDto {
	@IsNotEmpty({ message: 'page should not be empty' })
	@IsString({ message: 'page must be a string' })
	page?: string

	@IsOptional()
	@IsString({ message: 'search must be a string' })
	search?: string

    @IsOptional()
    @IsIn(['Yes', 'No'], { message: 'verify must be Yes or No' })
    verify?: string

    @IsOptional()
    @IsIn(['Yes', 'No'], { message: 'is reimbursable must be Yes or No' })
    isReimbursable?: string

    @IsOptional()
    @IsDecimal({ decimal_digits: '0,2' }, { message: 'start price must be a number with at most 2 decimals' })
    ppmStartPrice?: string

    @IsOptional()
    @IsDecimal({ decimal_digits: '0,2' }, { message: 'end price must be a number with at most 2 decimals' })
    ppmEndPrice?: number
}

export class verifyRejectProductDto {
	@IsNotEmpty({ message: 'status must not be empty' })
	verify!: boolean

	@IsNotEmpty({ message: 'pr_id must not be empty' })
	@IsUUID('4', { message: 'pr_id is not a valid UUID' })
	pr_id!: string
}

export class AddProductDto {
    @IsString()
    @IsNotEmpty()
    name!: string

    @IsOptional() @IsString()
    form?: string

    @IsOptional() @IsString()
    dosage?: string

    @IsOptional() @IsString()
    manufacturer?: string

    @IsOptional() @IsString()
    amm_number!: string

    @IsNumber({ maxDecimalPlaces: 2 }) @Min(0)
    ppm_price!: number

    @IsOptional() @IsString() @Length(1, 1)
    tableau?: string

    @IsOptional() @IsBoolean()
    is_reimbursable?: boolean

    @IsOptional() @IsString()
    code_tarif_reference?: string

    @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0)
    base_remboursement?: number

    @IsOptional() @IsBoolean()
    verified?: boolean

    @IsOptional() @IsString()
    category?: string
}

export class listedProductsBarDto {
    @IsIn(['week', 'month', 'year'])
    period!: 'week' | 'month' | 'year'

    @IsBoolean({ message: 'in stock must be a boolean' })
    inStock!: boolean

    @IsString({ message: 'region must be a string' })
    region!: string
}