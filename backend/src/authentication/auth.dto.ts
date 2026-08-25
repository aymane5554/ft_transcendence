import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches, IsIn } from 'class-validator';
import { role } from '@prisma/client'

export class register_dto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    @Matches(/^[a-zA-Z\s]+$/, {message: 'first name must only contain letters or space' })
    first_name!: string

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    @Matches(/^[a-zA-Z\s]+$/, { message: 'first name must only contain letters or space' })
    last_name!: string
    
    @IsString()
    @IsEmail({}, { message: 'email is invalid' })
    email!: string

    @IsString()
    @MinLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @MaxLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @Matches(/^[0-9]+$/, { message: 'phone number must contain numbers only' })
    phone_number!: string
    
    @IsNotEmpty({message: 'role is not selected'})
    @IsIn(['client', 'pharmacy'], { message: 'role should be client or pharmacie only' })
    role!: role

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    // .* needs to be understanded
    password!: string
}

export class login_dto {
    @IsString()
    @IsEmail({}, { message: 'invalid email' })
    email !: string
    
    @IsString()
    @IsNotEmpty()
    password !: string
}

export class forgot_password_dto {
    @IsString()
    @IsEmail({}, { message: 'invalid email' })
    email !: string
}

export class reset_password_dto {
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @Matches(/(?=.*[a-z])(?=.*[A-Z])/, { message: 'password must contain an uppercase letter and a lowercase letter' })
    password!: string

    token!: string
}

export class update_google_user_dto {
    @IsString()
    @MinLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @MaxLength(10, { message: 'phone number must be 10 or 9 numbers' })
    @Matches(/^[0-9]+$/, { message: 'phone number must contain numbers only' })
    phone_number!: string

    @IsNotEmpty({ message: 'role is not selected' })
    @IsIn(['client', 'pharmacy'], { message: 'role should be client or pharmacie only' })
    role!: role
}