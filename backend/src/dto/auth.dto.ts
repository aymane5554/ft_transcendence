import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn } from 'class-validator';
import { role } from '@prisma/client'

export class registerDto {
    @IsString({ message: 'first name must be a string' })
    @IsNotEmpty({ message: 'first name not provided' })
    @MaxLength(20, { message: 'first name must not be more that 20 chracters' })
    @Matches(/^[a-zA-Z\s]+$/, {message: 'first name must only contain letters or space' })
    first_name!: string

    @IsString({ message: 'last name must be a string' })
    @IsNotEmpty({ message: 'last name not provided' })
    @MaxLength(20, { message: 'last name must not be more that 20 chracters' })
    @Matches(/^[a-zA-Z\s]+$/, { message: 'first name must only contain letters or space' })
    last_name!: string
    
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
    
    @IsString({ message: 'role must be a string' })
    @IsNotEmpty({message: 'role is not selected'})
    @IsIn(['client', 'pharmacy'], { message: 'role should be client or pharmacie only' })
    role!: role

    @IsString({ message: 'region must be a string' })
    @IsNotEmpty({ message: 'region not provided' })
    region!: string
    
    @IsString({ message: 'city must be a string' })
    @IsNotEmpty({ message: 'city not provided' })
    city!: string

    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    // .* needs to be understanded
    password!: string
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

export class forgotPasswordDto {
    @IsString({ message: 'email must be a string' })
    @IsNotEmpty({ message: 'email not provided' })
    @IsEmail({}, { message: 'email is invalid' })
    email !: string
}

export class resetPasswordDto {
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    password!: string

    token!: string
}

export class updateGoogleUserDto {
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
    @IsIn(['client', 'pharmacy'], { message: 'role should be client or pharmacie only' })
    role!: role
}

export class code2faDto {
    @IsString({ message: 'code must be a string' })
    @IsNotEmpty({ message: 'code not provided' })
    @Matches(/^[0-9]+$/, { message: 'code must contain numbers only' })
    @MinLength(6, { message: 'code must contain 6 numbers' })
    @MaxLength(6, { message: 'code must be 6 numbers' })
    code!: string
}