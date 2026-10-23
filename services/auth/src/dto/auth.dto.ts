import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn } from 'class-validator';
import { role } from '@prisma/client'

export class registerDto {
    @Matches(/^[a-zA-Z\s]+$/, {message: 'first name must only contain letters or space' })
    @MaxLength(20, { message: 'first name must not be more that 20 chracters' })
    @IsString({ message: 'first name must be a string' })
    @IsNotEmpty({ message: 'first name not provided' })
    first_name!: string

    @Matches(/^[a-zA-Z\s]+$/, { message: 'first name must only contain letters or space' })
    @MaxLength(20, { message: 'last name must not be more that 20 chracters' })
    @IsString({ message: 'last name must be a string' })
    @IsNotEmpty({ message: 'last name not provided' })
    last_name!: string
    
    @IsEmail({}, { message: 'email is invalid' })
    @IsNotEmpty({ message: 'email not provided' })
    email!: string

    @Matches(/^[0-9]+$/, { message: 'phone number must contain numbers only' })
    @MinLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @MaxLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @IsString({ message: 'phone number must be a string' })
    @IsNotEmpty({ message: 'phone number not provided' })
    phone_number!: string

    @IsIn(['client', 'pharmacy'], { message: 'role should be client or pharmacie only' })
    @IsNotEmpty({message: 'role is not selected'})
    role!: role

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
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    password!: string
}

export class loginDto {
    @IsEmail({}, { message: 'email is invalid' })
    @IsNotEmpty({ message: 'email not provided' })
    email !: string
    
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    password !: string
}

export class forgotPasswordDto {
    @IsEmail({}, { message: 'email is invalid' })
    @IsNotEmpty({ message: 'email not provided' })
    email !: string
}

export class resetPasswordDto {
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    @MinLength(8, { message: 'password must be at least 8 chracters' })
    @IsString({ message: 'password must be a string' })
    @IsNotEmpty({ message: 'password not provided' })
    password!: string

    token!: string
}

export class updateGoogleUserDto {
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

    @IsNotEmpty({message: 'role is not selected'})
    @IsIn(['client', 'pharmacy'], { message: 'role should be client or pharmacie only' })
    role!: role
}

export class code2faDto {
    @Matches(/^[0-9]+$/, { message: 'code must contain numbers only' })
    @MinLength(6, { message: 'code must contain 6 numbers' })
    @MaxLength(6, { message: 'code must be 6 numbers' })
    @IsString({ message: 'code must be a string' })
    @IsNotEmpty({ message: 'code not provided' })
    code!: string
}