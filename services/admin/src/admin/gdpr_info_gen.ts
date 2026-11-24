import {
    Injectable,
    OnModuleDestroy,
    OnModuleInit,
    InternalServerErrorException,
    HttpException,
} from '@nestjs/common';
import puppeteer, { Browser } from 'puppeteer';
import { PrismaService } from '../prisma/prisma.service';
import { users } from '@prisma/client';

export function toMilitaryTime(date: Date | null | undefined): string | null {
    if (!date) return null;

    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');

    return `${hours}:${minutes}`;
}

function escapeHtml(value: unknown): string {
    if (value === null || value === undefined || value === '') return '—';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDate(date: Date | null | undefined): string {
    if (!date) return '—';
    return date.toLocaleDateString('en-GB', {
        timeZone: 'UTC',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

function formatDateTime(date: Date | null | undefined): string {
    if (!date) return '—';
    return `${date.toLocaleString('en-GB', {
        timeZone: 'UTC',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    })} UTC`;
}

function formatBool(value: boolean | null | undefined): string {
    return value ? 'Yes' : 'No';
}

function formatBytes(bytes: number | bigint | null | undefined): string {
    const num = Number(bytes ?? 0);
    if (!Number.isFinite(num) || num <= 0) return '0 B';
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function formatGuardType(type: string): string {
    return type === 'HEURES' ? '24_HEURES' : type;
}

@Injectable()
export class pdfgeneration implements OnModuleInit, OnModuleDestroy
{
    private browser: Browser | null = null;

    constructor(private readonly prisma: PrismaService) {}

    private async launchBrowser(): Promise<Browser>
    {
        return puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-dev-shm-usage'],
        });
    }

    private async getBrowser(): Promise<Browser>
    {
        if (!this.browser || !this.browser.connected) {
            this.browser = await this.launchBrowser();
        }
        return this.browser;
    }

    async onModuleInit()
    {
        this.browser = await this.launchBrowser();
    }

    async onModuleDestroy()
    {
        if (this.browser?.connected) {
            await this.browser.close();
        }
    }

    async gen(user: users)
    {
        const browser = await this.getBrowser();
        const page = await browser.newPage();
        try {
            await page.setJavaScriptEnabled(false);
            await page.setRequestInterception(true);
            page.on('request', (req) => {
                const url = req.url();
                if (url === 'about:blank') {
                    void req.continue();
                } else {
                    void req.abort();
                }
            });

            const export_date = formatDateTime(new Date());
            let sectionNo = 1;

            let user_data = `<!DOCTYPE html>
                <html lang="en">
                <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>Your personal data</title>
                <style>
                    body { font-family: Arial, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #222; font-size: 12px; }
                    h1 { font-size: 1.6rem; }
                    h2 { font-size: 1.2rem; margin-top: 2rem; border-bottom: 1px solid #ccc; padding-bottom: 0.25rem; }
                    h3 { font-size: 1rem; margin-top: 1.25rem; }
                    table { border-collapse: collapse; width: 100%; margin-top: 0.5rem; table-layout: fixed; }
                    tr { page-break-inside: avoid; }
                    th, td { border: 1px solid #ccc; padding: 0.4rem 0.6rem; text-align: left; vertical-align: top; word-break: break-word; overflow-wrap: anywhere; }
                    th { background: #f2f2f2; }
                    .note { color: #555; font-size: 0.9rem; }
                    .empty { color: #666; font-style: italic; margin-top: 0.4rem; }
                </style>
                </head>
                <body>

                <h1>Your personal data</h1>
                <p class="note">
                    Export generated on ${escapeHtml(export_date)} at your request.<br>
                    Account email: ${escapeHtml(user.email)}
                </p>

                <h2>${sectionNo++}. Account information</h2>
                <table>
                    <tr><th>First name</th><td>${escapeHtml(user.first_name)}</td></tr>
                    <tr><th>Last name</th><td>${escapeHtml(user.last_name)}</td></tr>
                    <tr><th>Email</th><td>${escapeHtml(user.email)}</td></tr>
                    <tr><th>Phone</th><td>${escapeHtml(user.phone)}</td></tr>
                    <tr><th>City</th><td>${escapeHtml(user.city)}</td></tr>
                    <tr><th>Region</th><td>${escapeHtml(user.region)}</td></tr>
                    <tr><th>Account type</th><td>${escapeHtml(user.role)}</td></tr>
                    <tr><th>Two-factor authentication</th><td>${escapeHtml(formatBool(user.enable_2fa))}</td></tr>
                    <tr><th>Account created</th><td>${escapeHtml(formatDateTime(user.created_at))}</td></tr>
                    ${user.change_role ? `<tr><th>Last role change</th><td>${escapeHtml(formatDateTime(user.change_role))}</td></tr>` : ''}
                    ${user.delete_at ? `<tr><th>Scheduled deletion</th><td>${escapeHtml(formatDateTime(user.delete_at))}</td></tr>` : ''}
                </table>`;

            let pharmacy_data = '';
            const pharmacy = await this.prisma.pharmacies.findUnique({
                where: { user_id: user.user_id },
            });

            if (pharmacy) {
                const [opening_hours, guards, listed_products] = await Promise.all([
                    this.prisma.pharmacy_standard_hours.findMany({
                        where: { ph_id: pharmacy.ph_id },
                        orderBy: { day_of_week: 'asc' },
                    }),
                    this.prisma.pharmacy_guards.findMany({
                        where: { ph_id: pharmacy.ph_id },
                        orderBy: { guard_date: 'asc' },
                    }),
                    this.prisma.listed_products.findMany({
                        where: { ph_id: pharmacy.ph_id },
                        orderBy: { created_at: 'desc' },
                        select: {
                            in_stock: true,
                            quantity: true,
                            updated_at: true,
                            products: {
                                select: {
                                    name: true,
                                    form: true,
                                    dosage: true,
                                    ppm_price: true,
                                },
                            },
                        },
                    }),
                ]);

                const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

                const openingHoursRows = opening_hours.length
                    ? opening_hours
                        .map(
                            (e) =>
                                `<tr><td>${escapeHtml(dayNames[e.day_of_week] ?? `Day ${e.day_of_week}`)}</td><td>${escapeHtml(toMilitaryTime(e.morning_open) ?? 'Closed')}</td><td>${escapeHtml(toMilitaryTime(e.morning_close) ?? 'Closed')}</td><td>${escapeHtml(toMilitaryTime(e.evening_open) ?? 'Closed')}</td><td>${escapeHtml(toMilitaryTime(e.evening_close) ?? 'Closed')}</td></tr>`,
                        )
                        .join('')
                    : '<tr><td colspan="5" class="empty">No opening hours configured.</td></tr>';

                const guardRows = guards.length
                    ? guards
                        .map(
                            (g) =>
                                `<tr><td>${escapeHtml(formatDate(g.guard_date))}</td><td>${escapeHtml(formatGuardType(g.type))}</td></tr>`,
                        )
                        .join('')
                    : '<tr><td colspan="2" class="empty">No guard shifts scheduled.</td></tr>';

                const inventoryRows = listed_products.length
                    ? listed_products
                        .map((lp) => {
                            const details = [lp.products.form, lp.products.dosage]
                                .filter(Boolean)
                                .join(' · ');
                            return `<tr><td>${escapeHtml(lp.products.name)}</td><td>${escapeHtml(details || '—')}</td><td>${escapeHtml(`${lp.products.ppm_price.toString()} MAD`)}</td><td>${escapeHtml(formatBool(lp.in_stock))}</td><td>${escapeHtml(lp.quantity)}</td><td>${escapeHtml(formatDateTime(lp.updated_at))}</td></tr>`;
                        })
                        .join('')
                    : '<tr><td colspan="6" class="empty">No medications listed in inventory.</td></tr>';

                pharmacy_data = `
                    <h2>${sectionNo++}. Pharmacy information &amp; inventory</h2>
                    <table>
                        <tr><th>Pharmacy name</th><td>${escapeHtml(pharmacy.name)}</td></tr>
                        <tr><th>Phone</th><td>${escapeHtml(pharmacy.phone)}</td></tr>
                        <tr><th>City / Region</th><td>${escapeHtml(pharmacy.city)} / ${escapeHtml(pharmacy.region)}</td></tr>
                        <tr><th>Location (lat, long)</th><td>${escapeHtml(pharmacy.latitude?.toString())}, ${escapeHtml(pharmacy.longitude?.toString())}</td></tr>
                        <tr><th>Verification status</th><td>${escapeHtml(pharmacy.status)}</td></tr>
                        <tr><th>Registered</th><td>${escapeHtml(formatDateTime(pharmacy.created_at))}</td></tr>
                    </table>

                    <h3>Opening hours</h3>
                    <table>
                        <tr><th>Day</th><th>Morning open</th><th>Morning close</th><th>Evening open</th><th>Evening close</th></tr>
                        ${openingHoursRows}
                    </table>

                    <h3>Guard duty dates</h3>
                    <table>
                        <tr><th>Date</th><th>Type</th></tr>
                        ${guardRows}
                    </table>

                    <h3>Listed medication inventory (${listed_products.length})</h3>
                    <table>
                        <tr><th>Medication</th><th>Form / Dosage</th><th>Price</th><th>In stock</th><th>Quantity</th><th>Last updated</th></tr>
                        ${inventoryRows}
                    </table>`;
            }

            const [watched_products, notif, conversations, user_storage, uploaded_files] =
                await Promise.all([
                    this.prisma.product_watchers.findMany({
                        where: { user_id: user.user_id },
                        select: {
                            listed_products: {
                                select: {
                                    products: { select: { name: true } },
                                    pharmacies: { select: { name: true } },
                                },
                            },
                        },
                    }),
                    this.prisma.notifications.findMany({
                        where: { user_id: user.user_id },
                        orderBy: { created_at: 'desc' },
                    }),
                    this.prisma.conversations.findMany({
                        where: {
                            OR: [
                                { user_id: user.user_id },
                                { ph_id: user.user_id },
                            ],
                        },
                        orderBy: { updated_at: 'desc' },
                        select: {
                            conv_id: true,
                            user_id: true,
                            ph_id: true,
                            created_at: true,
                            updated_at: true,
                            users_conversations_user_idTousers: {
                                select: { first_name: true, last_name: true },
                            },
                            users_conversations_ph_idTousers: {
                                select: {
                                    first_name: true,
                                    last_name: true,
                                    pharmacies: { select: { name: true } },
                                },
                            },
                            messages: {
                                orderBy: { created_at: 'asc' },
                                select: {
                                    sender_id: true,
                                    msg: true,
                                    title: true,
                                    msg_type: true,
                                    is_read: true,
                                    created_at: true,
                                },
                            },
                        },
                    }),
                    this.prisma.users_storage.findUnique({
                        where: { user_id: user.user_id },
                        select: { storage_used: true },
                    }),
                    this.prisma.files.findMany({
                        where: { sender_id: user.user_id },
                        orderBy: { created_at: 'desc' },
                        select: {
                            title: true,
                            extension: true,
                            file_size: true,
                            file_type: true,
                            media_type: true,
                            created_at: true,
                        },
                    }),
                ]);

            const watchedRows = watched_products.length
                ? watched_products
                    .map(
                        (wp) =>
                            `<tr><td>${escapeHtml(wp.listed_products.products?.name)}</td><td>${escapeHtml(wp.listed_products.pharmacies?.name)}</td></tr>`,
                    )
                    .join('')
                : '<tr><td colspan="2" class="empty">No watched products.</td></tr>';

            const notifRows = notif.length
                ? notif
                    .map(
                        (n) =>
                            `<tr><td>${escapeHtml(formatDateTime(n.created_at))}</td><td>${escapeHtml(n.message)}</td><td>${escapeHtml(formatBool(n.is_read))}</td></tr>`,
                    )
                    .join('')
                : '<tr><td colspan="3" class="empty">No notifications.</td></tr>';

            const conversationsHtml = conversations.length
                ? conversations
                    .map((conv) => {
                        const isClientSide = conv.user_id === user.user_id;
                        const phUser = conv.users_conversations_ph_idTousers;
                        const clientUser = conv.users_conversations_user_idTousers;
                        const counterpart = isClientSide
                            ? phUser?.pharmacies?.name ||
                              [phUser?.first_name, phUser?.last_name].filter(Boolean).join(' ') ||
                              'Pharmacy'
                            : [clientUser?.first_name, clientUser?.last_name]
                                  .filter(Boolean)
                                  .join(' ') || 'Client';

                        const msgRows = conv.messages.length
                            ? conv.messages
                                .map((m) => {
                                    const direction =
                                        m.sender_id === user.user_id ? 'Sent' : 'Received';
                                    let content: string;
                                    if (m.msg_type === 'delete_request') {
                                        content = '[Deleted message]';
                                    } else if (
                                        m.msg_type === 'image' ||
                                        m.msg_type === 'application'
                                    ) {
                                        content = `[${m.msg_type}: ${m.title || m.msg}]`;
                                    } else {
                                        content = m.msg;
                                    }
                                    return `<tr><td>${escapeHtml(formatDateTime(m.created_at))}</td><td>${escapeHtml(direction)}</td><td>${escapeHtml(m.msg_type ?? 'chat')}</td><td>${escapeHtml(content)}</td><td>${escapeHtml(formatBool(m.is_read))}</td></tr>`;
                                })
                                .join('')
                            : '<tr><td colspan="5" class="empty">No messages in this conversation.</td></tr>';

                        return `
                            <h3>Conversation with ${escapeHtml(counterpart)} (Started ${escapeHtml(formatDate(conv.created_at))})</h3>
                            <table>
                                <tr><th>Date</th><th>Direction</th><th>Type</th><th>Message</th><th>Read</th></tr>
                                ${msgRows}
                            </table>`;
                    })
                    .join('')
                : '<p class="empty">No chat conversations.</p>';

            const fileRows = uploaded_files.length
                ? uploaded_files
                    .map((f) => {
                        const fileName =
                            f.extension && !f.title.toLowerCase().endsWith(f.extension.toLowerCase())
                                ? `${f.title}${f.extension}`
                                : f.title;
                        return `<tr><td>${escapeHtml(fileName)}</td><td>${escapeHtml(f.file_type)}</td><td>${escapeHtml(f.media_type)}</td><td>${escapeHtml(formatBytes(f.file_size))}</td><td>${escapeHtml(formatDateTime(f.created_at))}</td></tr>`;
                    })
                    .join('')
                : '<tr><td colspan="5" class="empty">No uploaded files.</td></tr>';

            const rest_infos = `
                <h2>${sectionNo++}. Products you are watching</h2>
                <table>
                    <tr><th>Product</th><th>Pharmacy</th></tr>
                    ${watchedRows}
                </table>

                <h2>${sectionNo++}. Notifications</h2>
                <table>
                    <tr><th>Date</th><th>Message</th><th>Read</th></tr>
                    ${notifRows}
                </table>

                <h2>${sectionNo++}. Chat conversations &amp; messages</h2>
                ${conversationsHtml}

                <h2>${sectionNo++}. Uploaded files &amp; storage usage</h2>
                <p class="note">Storage used: ${escapeHtml(formatBytes(user_storage?.storage_used ?? 0))} / 30.00 MB</p>
                <table>
                    <tr><th>File name</th><th>Category</th><th>MIME type</th><th>Size</th><th>Uploaded</th></tr>
                    ${fileRows}
                </table>

                <h2>Your rights</h2>
                <p>
                    You can ask us to correct, delete, restrict or transfer your data, or object to its processing. Contact us at pharminfo.contact@gmail.com.
                </p>
                </body>
                </html>`;

            await page.setContent(user_data + pharmacy_data + rest_infos, {
                waitUntil: 'domcontentloaded',
            });

            return Buffer.from(
                await page.pdf({
                    format: 'A4',
                    printBackground: true,
                }),
            );
        } catch (error) {
            console.log('[GDPR PDF GENERATION]', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('something went wrong, try again later');
        } finally {
            await page.close();
        }
    }
}