import { IsEmail, IsNotEmpty, IsString } from "class-validator";


export class public_api_clients_dto
{
    @IsString()
    @IsNotEmpty()
    fullname!: string;

    @IsEmail()
    @IsNotEmpty()
    email!: string;
}
