export declare class MailService {
    private mailer;
    send_reset_email(recipient: string, token: string): Promise<void>;
}
