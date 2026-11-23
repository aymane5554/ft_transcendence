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

export class ExportAnalyticsDto {
    // listed products chart
    @IsDateString({}, { message: 'Products start date is not a valid date' })
    @IsOptional()
    productsStartDate?: string

    @IsDateString({}, { message: 'Products end date is not a valid date' })
    @IsOptional()
    productsEndDate?: string

    @IsIn(['true', 'false'], { message: 'Products verified must be true or false' })
    @IsOptional()
    productsVerified?: string

    @IsIn(['true', 'false'], { message: 'Products inStock must be true or false' })
    @IsOptional()
    productsInStock?: string

    // users roles chart
    @IsDateString({}, { message: 'Users start date is not a valid date' })
    @IsOptional()
    usersRolesStartDate?: string

    @IsDateString({}, { message: 'Users end date is not a valid date' })
    @IsOptional()
    usersRolesEndDate?: string

    @IsIn(['true', 'false'], { message: 'Users active must be true or false' })
    @IsOptional()
    usersRolesActive?: string

    // regions chart
    @IsDateString({}, { message: 'Regions start date is not a valid date' })
    @IsOptional()
    regionsStartDate?: string

    @IsDateString({}, { message: 'Regions end date is not a valid date' })
    @IsOptional()
    regionsEndDate?: string

    @IsIn(['accepted', 'pending'], { message: 'Regions status must be either accepted or pending' })
    @IsOptional()
    regionsStatus?: 'accepted' | 'pending'

    // cities chart
    @IsDateString({}, { message: 'Cities start date is not a valid date' })
    @IsOptional()
    citiesStartDate?: string

    @IsDateString({}, { message: 'Cities end date is not a valid date' })
    @IsOptional()
    citiesEndDate?: string

    @IsIn(['accepted', 'pending'], { message: 'Cities status must be either accepted or pending' })
    @IsOptional()
    citiesStatus?: 'accepted' | 'pending'

    @IsString({ message: 'Cities region must be a string' })
    @IsOptional()
    citiesRegion?: string
}
