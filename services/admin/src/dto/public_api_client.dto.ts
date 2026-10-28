import { IsEmail, IsNotEmpty, IsString } from "class-validator";


export class public_api_clients_dto
{
    @IsNotEmpty()
    @IsString()
    fullname!: string;

    @IsNotEmpty()
    @IsString()
    @IsEmail()
    email!: string;
}