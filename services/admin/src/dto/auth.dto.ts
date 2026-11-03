import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, Matches } from 'class-validator'

export class loginDto {
    @IsEmail({}, { message: 'Email is invalid' })
    @IsNotEmpty({ message: 'Email is required' })
    email!: string

    @IsString({ message: 'Password must be a string' })
    @IsNotEmpty({ message: 'Password is required' })
    password!: string
}

export class code2faDto {
    @Matches(/^[0-9]+$/, { message: 'Code must contain digits only' })
    @MinLength(6, { message: 'Code must be at least 6 digits long' })
    @MaxLength(6, { message: 'Code must not exceed 6 digits' })
    @IsString({ message: 'Code must be a string' })
    @IsNotEmpty({ message: 'Code is required' })
    code!: string
}
