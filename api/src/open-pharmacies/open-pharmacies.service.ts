import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class OpenPharmaciesService {

    constructor (private readonly prisma: PrismaService) {}

    //adding check using guard day &&
    async getpharmaciesbycity(city: string)
    {
        const formatTime = (time: string): Date => {
            return new Date(`1970-01-01T${time}:00.000Z`);
        };

        const current_date = new Date();
        const today = current_date.getDay();
        const todaynum =  (today > 1 && today < 5) ? today - 1 : undefined; //??
        const current_hour = current_date.toLocaleTimeString('en-US',{
            hour12: false,
            hour: '2-digit',
            minute: '2-digit'
        });
        console.log(todaynum + " | hour: " + current_hour);
        const data = this.prisma.pharmacies.findMany({
            where: {city: city, status: 'accepted', ...(todaynum && {pharmacy_standard_hours: {
                some:
                {
                    day_of_week: todaynum,
                    OR: [
                            {
                                morning_open : {lte: formatTime(current_hour)},
                                morning_close: {gte: formatTime(current_hour)}
                            },
                            {
                                evening_open: {lte: formatTime(current_hour)},
                                evening_close: {gte: formatTime(current_hour)}
                            }
                        ]
                    }}
                })
            },
            select: {
                ph_id: true,
                created_at: true,
                name: true,
                phone: true,
                latitude: true,
                longitude: true,
                city: true,
                region: true,
            }
        });

        return data;
    }
}
