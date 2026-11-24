import { guard_type } from "@prisma/client";
import { Transform } from "class-transformer";
import { IsIn, IsISO8601, IsNotEmpty } from "class-validator";


export class insert_guardtdo
{
    @IsNotEmpty()
    @IsISO8601()
    guard_date!: string


    @IsNotEmpty()
    @Transform(({ value }) => (value === '24_HEURES' ? guard_type.HEURES : value))
    @IsIn(Object.values(guard_type), { message: 'Guard type must be JOUR, NUIT, HEURES, or 24_HEURES' })
    type!: guard_type
}