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
                <html>
                <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                        <!-- Main Card -->
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 36px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">
                            
                            <!-- Header / Title -->
                            <tr>
                            <td align="center" style="padding-bottom: 20px;">
                                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #166534;">Password Reset</h1>
                                <p style="margin: 8px 0 0 0; font-size: 14px; color: #4b5563;">We received a request to reset your password.</p>
                            </td>
                            </tr>

                            <!-- Body Text -->
                            <tr>
                            <td style="padding-bottom: 24px; font-size: 14px; line-height: 1.6; color: #374151;">
                                Click the button below to choose a new password. For security reasons, this link will expire in <strong>10 minutes</strong>.
                            </td>
                            </tr>

                            <!-- Action Button -->
                            <tr>
                            <td align="center" style="padding-bottom: 28px;">
                                <a href="${reset_link}" target="_blank" style="display: inline-block; background-color: #166534; color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; padding: 13px 28px; border-radius: 6px;">
                                RESET PASSWORD
                                </a>
                            </td>
                            </tr>

                            <!-- Footer Notice -->
                            <tr>
                            <td style="font-size: 12px; color: #9ca3af; text-align: center;">
                                If you didn't request a password reset, you can safely ignore this email. Your account remains secure.
                            </td>
                            </tr>

                        </table>
                        </td>
                    </tr>
                    </table>
                </body>
                </html>
            `
        })
    }

}
