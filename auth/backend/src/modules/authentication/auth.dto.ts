import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class register_dto {

    @IsString()
    @IsNotEmpty()
    first_name: string

    @IsString()
    @IsNotEmpty()
    last_name: string

    @IsEmail()
    email: string

    @IsString()
    @IsNotEmpty()
    phone_number:string

    @IsString()
    @IsNotEmpty()
    role:string

    @IsString()
    @IsNotEmpty()
    password: string

}

export class login_dto {

    @IsEmail()
    email: string

    @IsString()
    @IsNotEmpty()
    password: string

}

