import { IsString, IsEmail, IsNotEmpty, IsIn, IsOptional, IsEnum, IsUUID,  IsDateString } from 'class-validator'
import { status } from '@prisma/client'

export class getPharmaciesParamsDto {
    @IsString({ message: 'Page must be a string' })
    @IsNotEmpty({ message: 'Page must not be empty' })
    page!: string

    @IsString({ message: 'Search must be a string' })
    @IsOptional()
    search?: string

    @IsString({ message: 'City must be a string' })
    @IsOptional()
    city?: string

    @IsString({ message: 'Region must be a string' })
    @IsOptional()
    region?: string

    @IsEnum(status, { message: 'Status must be pending, accepted' })
    @IsOptional()
    status?: status

    @IsIn(['asc', 'desc'], { message: 'Orderby must be either asc or desc' })
    orderby?: 'asc' | 'desc'

    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string
}

export class acceptRejectPharmacyDto {
    @IsIn(['accepted', 'rejected'], { message: 'Status must be accepted, rejected' })
    @IsNotEmpty({ message: 'Status must not be empty' })
    status!: 'accepted' | 'rejected'

    @IsUUID('4', { message: 'Ph_id must be a valid UUID' })
    @IsNotEmpty({ message: 'Ph_id must not be empty' })
    ph_id!: string

    @IsEmail({}, { message: 'Invalid email' })
    @IsNotEmpty({ message: 'Email is required' })
    email!: string

    @IsString({ message: 'Message must be a string' })
    @IsOptional()
    message?: string
}