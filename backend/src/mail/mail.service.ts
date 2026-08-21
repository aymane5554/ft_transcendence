import { Injectable } from '@nestjs/common'
import * as nodemailer from 'nodemailer'

@Injectable()
export class MailService {

    private mailer = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: Number(process.env.MAIL_PORT),
        secure: true,
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASSWORD
        }
    })

    async send_reset_email(recipient: string, token: string) {
        const reset_link = `http://localhost:3000/reset-password?token=${token}`
        await this.mailer.sendMail({
            from: 'Pharmap <contact@transcendence.com>',
            to: recipient,
            subject: 'Resetting password request',
            html: `
                <p>Click on the link below to reset your password</p>
                <p><a href="${reset_link}">click this link</a></p>
                <p>The link expires in 10 minutes</p>
                <p>If the request wasn't made by you ignore the link</p>
            `
        })
    }

}
