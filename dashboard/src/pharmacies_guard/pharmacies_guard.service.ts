import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { insert_guardtdo } from './DTO/guard.dto';
import { guard_type } from '@prisma/client';

@Injectable()
export class PharmaciesGuardService
{
    constructor(private prisma: PrismaService) {}

    async get_guards(id: string)
    {
        const guards = await this.prisma.pharmacy_guards.findMany({
            where: {ph_id: id},
            select: {
                id:true,
                guard_date: true,
                type: true
            }
        });

        return {
            success: true,
            data: guards
        }
    }

    async add_guards(id: string, body: insert_guardtdo)
    {

        const insert = await this.prisma.pharmacy_guards.create({
            data: {
                ph_id: id,
                guard_date: new Date(body.guard_date),
                type: body.type
            }
        })

        return {
            success: true,
            data: {}
        }
    }


    async delete_guard(id: string, guard_id: string)
    {
        const deleted = await this.prisma.pharmacy_guards.delete({
            where: {ph_id: id, id: guard_id}
        })

        return {
            success: true,
            data: {}
        }
    }
}
