import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches } from 'class-validator';

export class register_dto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    @Matches(/^[a-zA-Z\s]+$/, {message: 'first name must only contain letters or space' })
    first_name!: string

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    @Matches(/^[a-zA-Z\s]+$/, {message: 'first name must only contain letters or space' })
    last_name!: string

    @IsEmail({}, {message: 'email is invalid'})
    email!: string

    @IsString()
    @IsNotEmpty()
    @MinLength(9)
    @MaxLength(9)
    @Matches(/^[0-9]+$/, { message: 'phone number must contain numbers only' })
    phone_number!: string

    role !:string

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @Matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/, { message: 'password must contain an uppercase letter, a lowercase letter, and a special character' })
    // .* needs to be understanded
    password!: string
}

export class login_dto {
    @IsEmail({}, {message: 'email is invalid'})
    email !: string
    @IsString()
    @IsNotEmpty()
    password !: string
}