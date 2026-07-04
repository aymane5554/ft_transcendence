import { IsString, IsNotEmpty, IsNumber } from 'class-validator';


export class pharmacies_standard_hours{
    @IsNotEmpty()
    @IsString()
    open_hour!: string;

    @IsNotEmpty()
    @IsString()
    closing_hour!: string;

    @IsNotEmpty()
    @IsNumber()
    day_of_week!: number;
}