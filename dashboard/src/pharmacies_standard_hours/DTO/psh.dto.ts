import {
    IsString, IsNotEmpty, IsNumber, IsUUID, IsMilitaryTime, Max, Min, IsInt, ValidateNested, ArrayMinSize
    , ArrayMaxSize,
    IsOptional
} from 'class-validator';
import { Type } from 'class-transformer';

export class workingHoursday_dto
{
    @IsNotEmpty()
    @IsInt()
    @Max(4)
    @Min(0)
    day!: number

    @IsNotEmpty()
    @IsMilitaryTime() //00:00
    morning_open!: string;

    @IsNotEmpty()
    @IsMilitaryTime()
    morning_close!: string;

    @IsNotEmpty()
    @IsMilitaryTime()
    evening_open!: string;

    @IsNotEmpty()
    @IsMilitaryTime()
    evening_close!: string;
}

export class workingHoursWeek_dto
{
    @ValidateNested({ each: true })
    @Type(() => workingHoursday_dto)
    @ArrayMinSize(5)
    @ArrayMaxSize(5)
    days!: workingHoursday_dto[];
}