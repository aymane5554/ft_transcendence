import { Injectable } from '@nestjs/common'
import * as nodemailer from 'nodemailer'

export class MailService {

    private mailer = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: Number(process.env.MAIL_PORT),
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASSWORD
        }
    })

    async send_reset_email(recipient: string, token: string) {
        const reset_link = `http://localhost:3001/reset-password?token=${token}`
        await this.mailer.sendMail({
            from: 'contact@transcendence.com',
            to: recipient,
            subject: 'Resetting password request',
            html: `
                <p>Click on the link below to reset your password</p>
                <p><a href="${reset_link}"></a></p>
                <p>The link expires in 10 minutes</p>
                <p>If the request wasn't made by you ignore the link</p>
            `
        })
    }

}
