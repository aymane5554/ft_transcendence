import { IsString, IsNotEmpty, IsIn, IsOptional, IsEnum, IsUUID, IsDateString } from 'class-validator'
import { role } from '@prisma/client'

export class getUsersParamsDto {
    @IsString({ message: 'Page must be a string' })
    @IsNotEmpty({ message: 'Page must not be empty' })
    page?: string

    @IsString({ message: 'Search must be a string' })
    @IsOptional()
    search?: string

    @IsEnum(role, { message: 'Role must be admin, client, or pharmacy' })
    @IsOptional()
    role?: role

    @IsIn(['asc', 'desc'], { message: 'Orderby must be either asc or desc' })
    orderby?: 'asc' | 'desc'

    @IsDateString({}, { message: 'Start date is not a valid date' })
    @IsOptional()
    startDate?: string

    @IsDateString({}, { message: 'End date is not a valid date' })
    @IsOptional()
    endDate?: string
}

export class deleteIdDto {
    @IsUUID('4', { message: 'Id must be a valid UUID' })
    @IsNotEmpty({ message: 'Id must not be empty' })
    id!: string
}

export class UpdateUserRoleDto {
    @IsUUID('4', { message: 'Id must be a valid UUID' })
    @IsNotEmpty({ message: 'Id must not be empty' })
    id!: string

    @IsIn(['client', 'pharmacy'], { message: 'Role must be client or pharmacy' })
    @IsNotEmpty({ message: 'Role must not be empty' })
    role!: 'client' | 'pharmacy'
}