import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class open_pharmacies_query_dto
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