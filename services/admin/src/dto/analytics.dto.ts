import { IsString, IsNotEmpty, IsIn, IsBoolean } from 'class-validator'

export class PeriodStockAnalyticsDto {
    @IsIn(['week', 'month', 'year'], { message: 'Period must be week, month, or year' })
    period!: 'week' | 'month' | 'year'

    @IsBoolean({ message: 'InStock must be a boolean' })
    inStock!: boolean
}

export class CitiesAnalyticsDto {
    @IsString({ message: 'Region must be a string' })
    @IsNotEmpty({ message: 'Region is required' })
    region!: string
}