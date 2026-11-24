import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { insert_guardtdo } from './DTO/guard.dto';
import { guard_type, pharmacy_guards } from '@prisma/client';


export interface guards {
    id: string;
    guard_date: Date;
    type: guard_type;
}

@Injectable()
export class PharmaciesGuardService
{
    constructor(private prisma: PrismaService) {}

    private getTodayCasablanca(): Date
    {
        return new Date(
            new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' })
        );
    }

    async get_guards(id: string) : Promise<guards[]>
    {
        const today = this.getTodayCasablanca();

        const guards = await this.prisma.pharmacy_guards.findMany({
            where: { ph_id: id, guard_date: { gte: today } },
            select: {
                id:true,
                guard_date: true,
                type: true
            }
        });

        return guards;
    }

    async add_guards(id: string, body: insert_guardtdo) : Promise<{}>
    {

        const guard_date = new Date(body.guard_date);
        const today = this.getTodayCasablanca();

        if (Number.isNaN(guard_date.getTime()) || guard_date < today)
            throw new BadRequestException("Please provide a valid day");

        const check = await this.prisma.pharmacy_guards.findMany({
            where: {
                ph_id: id,
                guard_date: guard_date
            }
        })

        if (check.length)
            throw new BadRequestException("You already have a guard this day")

        const insert = await this.prisma.pharmacy_guards.create({
            data: {
                ph_id: id,
                guard_date: guard_date,
                type: body.type
            }
        })

        return {};
    }


    async delete_guard(id: string, guard_id: string) : Promise<{}>
    {
        const deleted = await this.prisma.pharmacy_guards.delete({
            where: {ph_id: id, id: guard_id}
        })

        return  {}
    }
}