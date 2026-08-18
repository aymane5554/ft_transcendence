import {
    IsString, IsNotEmpty, IsNumber, IsUUID, IsMilitaryTime, Max, Min, IsInt, ValidateNested, ArrayMinSize
    , ArrayMaxSize,
    IsOptional
} from 'class-validator';
import { Type } from 'class-transformer';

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

export class ph_id_dto
{
    @IsNotEmpty()
    // @IsUUID()
    id!: string;
}

export class workingHoursday_dto
{
    @IsNotEmpty()
    @IsInt()
    @Max(4)
    @Min(0)
    day!: number

    @IsMilitaryTime() //00:00
    morning_open!: string;

    @IsMilitaryTime()
    morning_close!: string;

    @IsOptional()
    @IsMilitaryTime()
    evening_open?: string | null;

    @IsOptional()
    @IsMilitaryTime()
    evening_close?: string | null;
}

export class workingHoursWeek_dto
{
    @ValidateNested({ each: true })
    @Type(() => workingHoursday_dto)
    @ArrayMinSize(5)
    @ArrayMaxSize(5)
    days!: workingHoursday_dto[];
}