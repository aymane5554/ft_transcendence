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

    async send2faCodeEmail(recipient: string, code: string) {
        await this.mailer.sendMail({
            from: `"PHARMINFO" <${process.env.MAIL_USER}>`,
            to: recipient,
            subject: 'Two Factor Authenticate Code',
            html: `
                <html>
                <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 36px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">

                            <tr>
                            <td align="center" style="padding-bottom: 24px;">
                                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #166534;">Verification Code</h1>
                                <p style="margin: 8px 0 0 0; font-size: 14px; color: #4b5563;">Use the code below to complete your sign in.</p>
                            </td>
                            </tr>

                            <tr>
                            <td align="center" style="padding-bottom: 24px;">
                                <!-- The Code Box -->
                                <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px 24px; display: inline-block;">
                                    <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #166534; margin-right: -8px;">
                                        ${code}
                                    </span>
                                </div>
                            </td>
                            </tr>

                            <tr>
                            <td style="padding-bottom: 24px; font-size: 14px; line-height: 1.6; color: #374151; text-align: center;">
                                For security reasons, this code will expire in <strong>5 minutes</strong>. Please do not share this code with anyone.
                            </td>
                            </tr>

                            <tr>
                            <td style="font-size: 12px; color: #9ca3af; text-align: center; line-height: 1.5;">
                                If you didn't attempt to sign in, you can safely ignore this email. Your account remains secure.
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
    async sendAcceptEmail(recipient: string) {
        await this.mailer.sendMail({
            from: `"PHARMINFO" <${process.env.MAIL_USER}>`,
            to: recipient,
            subject: 'Your pharmacy had been accepted',
            html: `
                <html>
                <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 36px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">

                            <tr>
                            <td align="center" style="padding-bottom: 24px;">
                                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #166534;">Pharmacy Approved</h1>
                                <p style="margin: 8px 0 0 0; font-size: 14px; color: #4b5563;">Your professional account is now active.</p>
                            </td>
                            </tr>

                            <tr>
                            <td style="padding-bottom: 28px; font-size: 14px; line-height: 1.6; color: #374151; text-align: center;">
                                Congratulations! Your pharmacy registration details have been successfully reviewed and verified by our admin team. You can now access your dashboard from your home page to manage your schedule, update your inventory, and configure your profile.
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
    async sendRejectEmail(recipient: string, message: string | undefined) {
        const formattedMessage = message?.replace(/\n/g, '<br>');
        await this.mailer.sendMail({
            from: `"PHARMINFO" <${process.env.MAIL_USER}>`,
            to: recipient,
            subject: 'Your pharmacy had been Rejected',
            html: `
                <html>
                <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 36px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">

                            <tr>
                            <td align="center" style="padding-bottom: 24px;">
                                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #166534;">Pharmacy Rejected</h1>
                                <p style="margin: 8px 0 0 0; font-size: 14px; color: #4b5563;">Your Pharmacy has been Rejected.</p>
                            </td>
                            </tr>

                            <tr>
                            <td style="padding-bottom: 28px; font-size: 14px; line-height: 1.6; color: #374151; text-align: center; word-break: break-word; overflow-wrap: break-word;">
                                ${formattedMessage}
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

    async send_deletion_notife_Email(recipient: string, message: string | undefined) {
        const formattedMessage = message?.replace(/\n/g, '<br>');
        await this.mailer.sendMail({
            from: `"PHARMINFO" <${process.env.MAIL_USER}>`,
            to: recipient,
            subject: 'Your Deletion Request',
            html: `
                <html>
                <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 36px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">

                            <tr>
                            <td align="center" style="padding-bottom: 24px;">
                                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #166534;">Account Deletion Request</h1>
                            </td>
                            </tr>

                            <tr>
                            <td style="padding-bottom: 28px; font-size: 14px; line-height: 1.6; color: #374151; text-align: center; word-break: break-word; overflow-wrap: break-word;">
                                ${formattedMessage}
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

    async sendDataExport(to: string, pdf: Buffer) {
        await this.mailer.sendMail({
            from: `"PHARMINFO" <${process.env.MAIL_USER}>`,
            to,
            subject: 'Your personal data export',
            text: 'Hello,\n\nAs requested, your personal data export is attached.',
            html: '<p>Hello,</p><p>As requested, your personal data export is attached.</p>',
            attachments: [
                {
                    filename: 'my-data.pdf',
                    content: pdf,
                    contentType: 'application/pdf',
                },
            ],
        });
    }

    async send_public_api_token(recipient: string, message: string | undefined) {
        const formattedMessage = message?.replace(/\n/g, '<br>');
        await this.mailer.sendMail({
            from: `"PHARMINFO" <${process.env.MAIL_USER}>`,
            to: recipient,
            subject: 'Your Public Api Access',
            html: `
                <html>
                <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 36px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">

                            <tr>
                            <td align="center" style="padding-bottom: 24px;">
                                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #166534;">Public Api Access Token</h1>
                            </td>
                            </tr>

                            <tr>
                            <td style="padding-bottom: 28px; font-size: 14px; line-height: 1.6; color: #374151; text-align: center; word-break: break-word; overflow-wrap: break-word;">
                                ${formattedMessage}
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
    async send_reset_public_api_token(recipient: string, message: string | undefined) {
        const formattedMessage = message?.replace(/\n/g, '<br>');
        await this.mailer.sendMail({
            from: `"PHARMINFO" <${process.env.MAIL_USER}>`,
            to: recipient,
            subject: 'Your Reset Request of Public Api Access',
            html: `
                <html>
                <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 40px 16px;">
                    <tr>
                        <td align="center">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 36px 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">

                            <tr>
                            <td align="center" style="padding-bottom: 24px;">
                                <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #166534;">New Public Api Access Token</h1>
                            </td>
                            </tr>

                            <tr>
                            <td style="padding-bottom: 28px; font-size: 14px; line-height: 1.6; color: #374151; text-align: center; word-break: break-word; overflow-wrap: break-word;">
                                ${formattedMessage}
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
