import { IsString, IsNotEmpty, IsBoolean, IsDateString, IsOptional, IsIn } from 'class-validator'

export class DateRangeStockAnalyticsDto {
    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string

    @IsBoolean({ message: 'Verified must be a boolean' })
    @IsNotEmpty({ message: "Verified is required" })
    verified!: boolean

    @IsBoolean({ message: 'InStock must be a boolean' })
    @IsNotEmpty({ message: "InStock is required" })
    inStock!: boolean
}

export class UsersAnalyticsDto {
    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string

    @IsBoolean({ message: 'Active must be a boolean' })
    @IsNotEmpty({ message: "Active is required" })
    active!: boolean
}

export class RegionAnalyticsDto {
    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string

    @IsIn(['accepted', 'pending'], { message: 'Status must be either accepted or pending' })
    @IsNotEmpty({ message: 'Status is required' })
    status!: 'accepted' | 'pending'
}

export class CitiesAnalyticsDto {
    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string

    @IsIn(['accepted', 'pending'], { message: 'Status must be either accepted or pending' })
    @IsNotEmpty({ message: 'Status is required' })
    status!: 'accepted' | 'pending'

    @IsString({ message: 'Region must be a string' })
    @IsNotEmpty({ message: 'Region is required' })
    region!: string
}
