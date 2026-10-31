import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min, IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class Products_query_dto
{
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    page: number = 1;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    limit: number = 15;
}

export class Products_query_search_dto
{
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    page: number = 1;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(1)
    limit: number = 15;

    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    q!: string;
}