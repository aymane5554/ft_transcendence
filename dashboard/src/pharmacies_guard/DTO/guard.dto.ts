import { guard_type } from "@prisma/client";
import { IsDate, IsNotEmpty, IsString } from "class-validator";


export class insert_guardtdo
{
    @IsNotEmpty()
    @IsDate()
    guard_date!: Date


    @IsNotEmpty()
    @IsString()
    type!: guard_type
}