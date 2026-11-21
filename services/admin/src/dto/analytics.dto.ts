import { IsString, IsNotEmpty, IsIn, IsBoolean, IsDateString } from 'class-validator'

export class PeriodStockAnalyticsDto {
    @IsIn(['week', 'month', 'year'], { message: 'Period must be week, month, or year' })
    period!: 'week' | 'month' | 'year'

    @IsBoolean({ message: 'InStock must be a boolean' })
    inStock!: boolean
}

export class DateRangeStockAnalyticsDto {
    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsNotEmpty({ message: 'Start date is required' })
    startDate!: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsNotEmpty({ message: 'End date is required' })
    endDate!: string

    @IsBoolean({ message: 'InStock must be a boolean' })
    verified!: boolean

    @IsBoolean({ message: 'InStock must be a boolean' })
    inStock!: boolean
}

export class CitiesAnalyticsDto {
    @IsString({ message: 'Region must be a string' })
    @IsNotEmpty({ message: 'Region is required' })
    region!: string
}
