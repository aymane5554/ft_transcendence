import { guard_type } from "@prisma/client";
import { IsIn, IsISO8601, IsNotEmpty } from "class-validator";


export class insert_guardtdo
{
    @IsNotEmpty()
    @IsISO8601()
    guard_date!: string


    @IsNotEmpty()
    @IsIn(['JOUR', 'NUIT', '24_HEURES'], { message: 'Guard type must be JOUR, NUIT, or 24_HEURES' })
    type!: guard_type
}