import { Injectable, OnModuleDestroy, OnModuleInit, InternalServerErrorException,
    NotFoundException, HttpException
 } from '@nestjs/common';
import puppeteer, { Browser } from 'puppeteer';
import { PrismaService } from '../prisma/prisma.service';
import type { Request } from 'express';
import { users } from '@prisma/client';


export function toMilitaryTime(date: Date | null | undefined): string | null {
    if (!date) return null;

    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');

    return `${hours}:${minutes}`;
}

@Injectable()
export class pdfgeneration implements OnModuleInit, OnModuleDestroy
{
    private browser!: Browser;

    constructor(private readonly prisma: PrismaService) {}

    async onModuleInit()
    {
        this.browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox']});
    }

    async onModuleDestroy()
    {
        await this.browser.close();
    }

    async gen(user: users)
    {
        const page = await this.browser.newPage();
        try{
            await page.setJavaScriptEnabled(false);

            let user_data: string = '';
            let pharmacy_data : string = '';
            let rest_infos : string = '';

            const now_date = new Date();
            let export_date = now_date.toLocaleDateString('en-GB', {
                timeZone: 'UTC',
                day: 'numeric',
                month: 'numeric',
                year: 'numeric',
            });

            user_data = `<!DOCTYPE html>
                <html lang="en">
                <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>Your personal data</title>
                <style>
                    body { font-family: Arial, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #222; }
                    h1 { font-size: 1.6rem; }
                    h2 { font-size: 1.2rem; margin-top: 2rem; border-bottom: 1px solid #ccc; padding-bottom: 0.25rem; }
                    table { border-collapse: collapse; width: 100%; margin-top: 0.5rem; }
                    th, td { border: 1px solid #ccc; padding: 0.4rem 0.6rem; text-align: left; vertical-align: top; }
                    th { background: #f2f2f2; }
                    .note { color: #555; font-size: 0.9rem; }
                    .scroll { overflow-x: auto; }
                </style>
                </head>
                <body>
                
                <h1>Your personal data</h1>
                <p class="note">
                    Export generated on ${export_date} at your request.<br>
                    Account email: ${user.email}
                </p>
                
                <h2>1. Account information</h2>
                <table>
                    <tr><th>First name</th><td>${user.first_name}</td></tr>
                    <tr><th>Last name</th><td>${user.last_name}</td></tr>
                    <tr><th>Email</th><td>${user.email}</td></tr>
                    <tr><th>Phone</th><td>${user.phone}</td></tr>
                    <tr><th>City</th><td>${user.city}</td></tr>
                    <tr><th>Region</th><td>${user.region}</td></tr>
                    <tr><th>Account type</th><td>${user.role}</td></tr>
                    <tr><th>Two-factor authentication</th><td>${user.enable_2fa}</td></tr>
                    <tr><th>Account created</th><td>${user.created_at}</td></tr>
                </table>`;

            if (user.role === 'pharmacy')
            {
                const pharmacy = await this.prisma.pharmacies.findUnique({
                    where: {user_id: user.user_id}
                });

                if (pharmacy)
                {
                    const opening_hours = await this.prisma.pharmacy_standard_hours.findMany({
                        where: { ph_id: pharmacy.ph_id }
                    })

                    const dayNames =  ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

                    const guards = await this.prisma.pharmacy_guards.findMany({
                        where: { ph_id: pharmacy.ph_id }
                    })

                    pharmacy_data = `
                        <h2>2. Pharmacy information</h2>
                        <table>
                            <tr><th>Pharmacy name</th><td>${pharmacy.name}</td></tr>
                            <tr><th>Phone</th><td>${pharmacy.phone}</td></tr>
                            <tr><th>INPE</th><td>${pharmacy.inpe}</td></tr>
                            <tr><th>RC</th><td>${pharmacy.rc}</td></tr>
                            <tr><th>Patente</th><td>${pharmacy.patente}</td></tr>
                            <tr><th>City / Region</th><td>${pharmacy.city} / ${pharmacy.region}</td></tr>
                            <tr><th>Location (lat, long)</th><td>${pharmacy.latitude}, ${pharmacy.longitude}</td></tr>
                            <tr><th>Verification status</th><td>${pharmacy.status}</td></tr>
                            <tr><th>Registered</th><td>${pharmacy.created_at}</td></tr>
                        </table>
                        
                        <h3>Opening hours</h3>
                        <div class="scroll">
                            <table>
                                <tr><th>Day</th><th>Morning open</th><th>Morning close</th><th>Evening open</th><th>Evening close</th></tr>
                                ${opening_hours.map(e => (
                                    `<tr><td>${dayNames[e.day_of_week]}</td><td>${toMilitaryTime(e.morning_open)}</td><td>${toMilitaryTime(e.morning_close)}</td><td>${toMilitaryTime(e.evening_open)}</td><td>${toMilitaryTime(e.evening_close)}</td></tr>`
                            )).join('')}
                            </table>
                        </div>
                        
                        <h3>Guard duty dates</h3>
                        <table>
                            <tr><th>Date</th><th>Type</th></tr>
                            ${guards.map(g => (
                                `<tr><td>${g.guard_date.toLocaleDateString('en-GB', {
                                    timeZone: 'UTC',
                                    day: 'numeric',
                                    month: 'numeric',
                                    year: 'numeric',
                                })}</td><td>${g.type}</td></tr>`
                            )).join('')}
                        </table>`;
                }
            }
                
            const watched_products = await this.prisma.product_watchers.findMany({
                where: { user_id: user.user_id },
                select: {
                    listed_products:
                    {
                        select:
                        {
                            products:
                            {
                                select: {
                                    name:true
                                }
                            },
                            pharmacies:
                            {
                                select:{
                                    name: true
                                }
                            }
                        }
                    }
                }
            });
            
            const notif = await this.prisma.notifications.findMany({
                where: { user_id: user.user_id }
            })

            rest_infos = `<h2>3. Products you are watching</h2>
                <table>
                    <tr><th>Product</th><th>Pharmacy</th></tr>
                    ${watched_products.map(wp => (
                        `<tr><td>${wp.listed_products.products?.name}</td><td>${wp.listed_products.pharmacies?.name}</td></tr>`
                    )).join('')}
                </table>
                
                <h2>4. Notifications</h2>
                <table>
                    <tr><th>Date</th><th>Message</th><th>Read</th></tr>
                    ${notif.map(n => (
                        `<tr><td>${n.created_at.toLocaleDateString('en-GB', {
                            timeZone: 'UTC',
                            hour: '2-digit',
                            minute: '2-digit',
                            day: 'numeric',
                            month: 'numeric',
                            year: 'numeric',
                    })}</td><td>${n.message}</td><td>${n.is_read}</td></tr>`
                    )).join('')}
                </table>
                
                <h2>Your rights</h2>
                <p>
                    You can ask us to correct, delete, restrict or transfer your data, or object to its processing. Contact us.
                </p>
                </body>
                </html>`

            await page.setContent(user_data + pharmacy_data + rest_infos);

            return Buffer.from(await page.pdf({
                format: 'A4',
                printBackground: true
            }));
        } catch(error) {
            console.log('[GDPR PDF GENERATION]', error);
            if (error instanceof HttpException)
                throw error
            throw new InternalServerErrorException('something went wrong, try again later')
        }finally
        {
            page.close();
        }
    }
}