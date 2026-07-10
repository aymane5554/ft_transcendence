import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class register_dto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    first_name !: string
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    last_name !: string
    @IsEmail()
    email !: string
    @IsString()
    @IsNotEmpty()
    @MinLength(9)
    @MaxLength(9)
    phone_number !:string
    @IsString()
    @IsNotEmpty()
    role !:string
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    password !: string
}

export class login_dto {
    @IsEmail()
    email !: string
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    password !: string
}

