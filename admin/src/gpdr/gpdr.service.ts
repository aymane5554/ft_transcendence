import { Injectable, NotFoundException, StreamableFile } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InternalServerErrorException } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { HttpException } from '@nestjs/common';
import { pdfgeneration } from './gdpr_info_gen';
import type { Request } from 'express';




@Injectable()
export class GpdrService {

    constructor (private readonly prisma: PrismaService, private readonly mail: MailService,
        private readonly pdfgen: pdfgeneration
    ) {}

    async deleteuser(req: Request)
    {
        try
        {
            const payload: any = req['user'];
            if (!payload)
                throw new InternalServerErrorException('somthing went wrong');
            
            const user = await this.prisma.users.findUnique({
                where: {user_id: payload.user_id }
            })

            if (!user)
                throw new NotFoundException('User Not Found');
    
            const deletion_date = new Date();
            deletion_date.setDate(deletion_date.getDate() + 14);
    
            const update = await this.prisma.users.update({
                where: { user_id: user.user_id },
                data: {
                    delete_at: deletion_date
                }
            })
    
            const formated_date  = deletion_date.toLocaleDateString('en_GB', {
                timeZone: 'UTC',
                day: 'numeric',
                month: 'numeric',
                year: 'numeric',
            })
    
            this.mail.send_deletion_notife_Email(`Your account will be deleted on ${formated_date}. If you log in before then, your deletion request will be canceled.`,user?.email);
        } catch(error) {
            console.log('[GDPR DELETE REQUEST]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }

    async requestData(req: Request)
    {
        try{
            const payload: any = req['user'];
            if (!payload)
                throw new InternalServerErrorException('somthing went wrong');
            
            const user = await this.prisma.users.findUnique({
                where: { user_id: payload.user_id }
            })
    
            if (!user)
                throw new NotFoundException('User Not Found');

            const buff = await this.pdfgen.gen(user);
            if (buff)
            {
                this.mail.sendDataExport(user.email, buff);
            }
        } catch(error) {
            console.log('[GDPR PDF GENERATION]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }
    }
}
