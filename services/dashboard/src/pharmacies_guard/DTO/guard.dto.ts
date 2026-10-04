import { guard_type } from "@prisma/client";
import { IsISO8601, IsNotEmpty, IsString } from "class-validator";


export class insert_guardtdo
{
    @IsNotEmpty()
    @IsISO8601()
    guard_date!: string


    @IsNotEmpty()
    @IsString()
    type!: guard_type
}