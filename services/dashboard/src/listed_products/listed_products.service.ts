import { Body, Query, NotFoundException, StreamableFile, BadRequestException, HttpException, InternalServerErrorException } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from './DTO/list_product.dto'
import { listed_products } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import * as csv from 'fast-csv';
import type { Response, Request } from 'express';
import * as excel from 'exceljs';


const check_ext_type = (content_type: string | null): 'csv' | 'xlsx' | null => {
    const t = (content_type ?? '').trim().toLowerCase();

    if (
        t.startsWith('application/vnd.openxmlformats-officedocument.spreadsheetml') ||
        t.startsWith('application/vnd.ms-excel.sheet.macroenabled') ||
        t.startsWith('application/vnd.ms-excel')
    )
        return 'xlsx';

    if (
        t.startsWith('text/csv') ||
        t.startsWith('text/x-csv') ||
        t.startsWith('application/csv') ||
        t.startsWith('application/x-csv') ||
        t.startsWith('text/plain')
    )
        return 'csv';

    return null;
};

interface RawProduct {
  name: string;
  form: string;
  dosage: string;
  category: string;
  ppm_price: string;
  verified: string;
  in_stock: string;
  quantity: string;
}

interface Product {
  name: string;
  form: string;
  dosage: string;
  category: string;
  price: number;
  verified: boolean;
  inStock: boolean;
  quantity: number;
}

const REQUIRED_HEADERS = [
  'name', 'form', 'dosage', 'category',
  'ppm_price', 'verified', 'in_stock', 'quantity',
];

function product_error(p: Product): string | null {
  if (!p.name)
    return 'name is empty';
  if (!Number.isFinite(p.price) || p.price < 0)
    return 'ppm_price must be a non-negative number';
  if (!Number.isInteger(p.quantity) || p.quantity < 0)
    return 'quantity must be a non-negative integer';
  return null;
}

function to_number(v: any): number {
  if (typeof v === 'number')
        return v;
  if (typeof v === 'string')
        return Number(v.replace(/["'\s]/g, ''));
  return NaN;
}

function to_bool(v: any): boolean {
  if (typeof v === 'boolean')
        return v;
  return String(v).trim().toLowerCase() === 'true';
}

function to_str(v: any): string {
  return v == null ? '' : String(v).trim();
}

function is_valid_product(p: Product): boolean {
  return (
    typeof p.name === 'string' && p.name.trim() !== '' &&
    Number.isFinite(p.price) && p.price >= 0 &&
    Number.isInteger(p.quantity) && p.quantity >= 0
  );
}

function parse_csv(buff: Buffer) : Promise<Product[]> {
    return new Promise((resolve, reject) => {
        const Products: Product[] = [];

        csv.parseString<RawProduct, Product>(buff.toString('utf-8'), {
            headers: true,
            trim: true,
            ignoreEmpty: true
        })
        .on('headers', (headers: string[]) => {
            const found = headers.map(h => h.trim());
            const missing = REQUIRED_HEADERS.filter(h => !found.includes(h));
            if (missing.length)
                reject(new BadRequestException(`Missing required columns: ${missing.join(', ')}`));
        })
        .transform((row: RawProduct): Product => ({
            name: row.name,
            form: row.form,
            dosage: row.dosage,
            category: row.category,
            price: Number(row.ppm_price),
            verified: row.verified === 'true',
            inStock: parseInt(row.quantity, 10) > 0,
            quantity: parseInt(row.quantity, 10),
        }))
        .validate(is_valid_product)
        .on('data-invalid', (_row, rowNumber) =>
            reject(new BadRequestException(`Invalid data at row ${rowNumber}`)))
        .on('error', reject)
        .on('data', (p: Product) => Products.push(p))
        .on('end', () => resolve(Products));
    })
}

function parse_xlsx(buff: ArrayBuffer) : Promise<(Product | undefined)[]>
{
    return new Promise(async (resolve, reject) => {
        try{
            const workbook = new excel.Workbook();

            await workbook.xlsx.load(buff);

            const sheet = workbook.getWorksheet(1);

            if (!sheet)
                return reject(new BadRequestException('Worksheet not found'));

            const values = sheet.getSheetValues();

            if (!values || values.length < 2)
                return resolve([]);

            const found = ((values[1] as any[]) ?? [])
                .slice(1)
                .map(h => String(h ?? '').trim());

            const headersOk =
                found.length >= REQUIRED_HEADERS.length &&
                REQUIRED_HEADERS.every((h, i) => found[i] === h);

            if (!headersOk)
                return reject(new BadRequestException(`Invalid headers. Expected in order: ${REQUIRED_HEADERS.join(', ')}`));

            const products: (Product | undefined)[] = values.map((row, idx) => {
                if (idx <= 1) return;

               return {
                    name: to_str(row?.[1]),
                    form: to_str(row?.[2]),
                    dosage: to_str(row?.[3]),
                    category: to_str(row?.[4]),
                    price: to_number(row?.[5]),
                    verified: to_bool(row?.[6]),
                    inStock: to_number(row?.[8]) > 0,
                    quantity: to_number(row?.[8]),
                }
            }).filter((p) => p !== undefined);

            for (let i = 0; i < products.length; i++) {
                const err = product_error(products[i] as Product);
                if (err)
                    return reject(new BadRequestException(`Row ${i + 2}: ${err}`));
            }

            resolve(products);

        } catch (err: any)
        {
            reject(err);
        }
    })
}

export interface table_data
{
    name?: string | undefined;
    form?: string | null | undefined;
    dosage?: string | null | undefined;
    category?: string | null | undefined;
    ppm_price?: Decimal | undefined;
    verified?: boolean | null | undefined;
    quantity: number;
    id: string;
    in_stock: boolean | null;
}

@Injectable()
export class ListedProductsService {
    constructor(private prisma: PrismaService) {}
    
    async list_products(id: string, @Body() lproduct: list_product_dto): Promise<listed_products>
    {
        const product = await this.prisma.products.findUnique({
            where: { pr_id: lproduct.product_id }
        });

        const ph = await this.prisma.pharmacies.findUnique({
            where: { ph_id: id }
        });

        if (!product || !ph)
            throw new NotFoundException('Pharmacie or Product is Not Found');
        
        const insert = await this.prisma.listed_products.create({
            data: {
                ph_id: id,
                pr_id: lproduct.product_id,
                quantity: lproduct.quantity,
                in_stock: lproduct.quantity > 0 ? true : false
            }
        });

        try{
            const notif = await fetch("http://notifications:4040/notifications/internal/broadcast/new_listed_product",
                {
                    method: 'post',
                    headers: { "x-internal-secret": process.env.INTERNAL_SECRET_NOTIF ?? "",
                        "Content-Type": "application/json"
                     },
                    body: JSON.stringify({ city: ph.city, message: `${ph.name} Has Listed New Medicament: ${product.name} [${insert.quantity} Is Available]`})
        });

            if (!notif.ok)
            {
                const json = await notif.json();
                throw new Error(json?.error?.message ?? json?.message ??  `fetch returned ${notif.status}`);
            }
        }catch (err: any)
        {
            console.log("[notif failed]:" + err.message);
        }

        try {
            await fetch(`${process.env.ADMIN_CONTAINER_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {
            console.log('[NOTIFY ANALITYCS ERROR]', error)
        }

        return insert;
    } 


    async Table_Product(@Query() query: table_product_query__dto, id: string) : Promise<{ totalpages: number, data: table_data[]}>
    {
        const search = query.q || "";
        const sortby = query.sortby ?? 'name';
        const sortorder = query.sortorder ?? 'asc'
        const instock = query.instock ?? undefined;
        const unverfied = query.unverfied ?? true;
        const [data, totalItems] = await this.prisma.$transaction([
            this.prisma.listed_products.findMany({
                where: { ph_id: id,
                    products:
                    {
                        ...(search && { name:{
                            contains: search,
                            mode: "insensitive"
                        }}),
                        ...(unverfied === false && { verified: true }),
                    },
                    in_stock: instock,
                },
                take: query.limit,
                skip: (query.page - 1) * query.limit,
                select: {
                    id: true,
                    products: {
                        select: {
                            name: true,
                            form: true,
                            dosage: true,
                            category: true,
                            ppm_price: true,
                            verified: true
                        },
                    },
                    in_stock: true,
                    quantity: true,
                },
                orderBy: sortby === 'updated_at' ? { [sortby] : sortorder } : { products: {
                    [sortby]: sortorder
                }}
            }),

           this.prisma.listed_products.count({
                where: { ph_id: id,
                    products:
                    {
                        ...(search && {name:{
                            contains: search,
                            mode: "insensitive"
                        }}),
                        ...(unverfied === false && {
                            verified: true
                        })
                    },
                    in_stock: instock,
                 }
            })
        ]);

        const totalPages = Math.ceil(totalItems / query.limit);

        const flatobj = data.map(item => {
            const { products, quantity, ...rest } = item;

            return {
                ...rest,
                quantity,
                ...products
            }
        });

        return {
            totalpages: totalPages,
            data: flatobj
        };
    }

    async Public_Table_Product(@Query() query: table_product_query__dto, id: string) : Promise<{ totalpages: number, data: table_data[]}>
    {
        if (!id)
            throw new BadRequestException("Non Valid UUID");

        const pharmacy = await this.prisma.pharmacies.findUnique({
            where: { ph_id: id }
        })

        if (!pharmacy)
            throw new NotFoundException("Pharmacy Not Found");

        if (pharmacy.status !== 'accepted')
            throw new NotFoundException("Pharmacy Not Found");

        const search = query.q || "";
        const sortby = query.sortby ?? 'name';
        const sortorder = query.sortorder ?? 'asc'
        const instock = query.instock ?? undefined;
        const unverfied = query.unverfied ?? true;
       const [data, totalItems] = await this.prisma.$transaction([
            this.prisma.listed_products.findMany({
                where: { ph_id: id,
                    products:
                    {
                        ...(search && { name:{
                            contains: search,
                            mode: "insensitive"
                        }}),
                        ...(unverfied === false && { verified: true }),
                    },
                    in_stock: instock,
                },
                take: query.limit,
                skip: (query.page - 1) * query.limit,
                select: {
                    id: true,
                    products: {
                        select: {
                            name: true,
                            form: true,
                            dosage: true,
                            category: true,
                            ppm_price: true,
                            verified: true
                        },
                    },
                    in_stock: true,
                    quantity: true,
                },
                orderBy: sortby === 'updated_at' ? { [sortby] : sortorder } : { products: {
                    [sortby]: sortorder
                }}
            }),

           this.prisma.listed_products.count({
                where: { ph_id: id,
                    products:
                    {
                        ...(search && {name:{
                            contains: search,
                            mode: "insensitive"
                        }}),
                        ...(unverfied === false && {
                            verified: true
                        })
                    },
                    in_stock: instock,
                 }
            })
        ]);

        const totalPages = Math.ceil(totalItems / query.limit);

        const flatobj = data.map(item => {
            const { products, quantity, ...rest } = item;

            return {
                ...rest,
                quantity,
                ...products
            }
        });

        return {
            totalpages: totalPages,
            data: flatobj
        };
    }

    async GetListedProducts(id: string): Promise<listed_products[]>
    {
        const rows = await this.prisma.listed_products.findMany({
            where: { ph_id: id },
        });

        return rows;
    }

    async UpdateListedProduct(id: string, body: UpdateListedProduct_dto, ph_id: string): Promise<listed_products>
    {
        const lp_check = await this.prisma.listed_products.findUnique({
            where: { id: id, ph_id: ph_id },
            select: {
                quantity: true,
                products: {
                    select: {
                        name: true
                    }
                },
                pharmacies: {
                    select: {
                        name: true
                    }
                }
            }
        });
        
        if (!lp_check)
            throw new NotFoundException("The Product Is Not Listed");
        
        const old_status = lp_check.quantity > 0 ? (lp_check.quantity > 10 ? "Is In Stock" : "Is About To run out Of Stock") : "Is Out Of Stock";

        const update = await this.prisma.listed_products.update({
            where: { id: id, ph_id: ph_id },
            data: {
                quantity: body.quantity,
                in_stock: body.quantity > 0 ? true : false,
                updated_at: new Date()
            }
        })
        
        let status = update.quantity > 0 ? (update.quantity > 10 ? "Is In Stock" : "Is About To run out Of Stock") : "Is Out Of Stock";

        if (old_status !== status)
        {
            try{
                const notif = await fetch("http://notifications:4040/notifications/internal/broadcast",
                    {
                        method: 'post',
                        headers: { "x-internal-secret": process.env.INTERNAL_SECRET_NOTIF ?? "",
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ prId: id, message: `${lp_check.products?.name} 
                        ${status} At ${lp_check.pharmacies?.name}` })
            });
    
            if (!notif.ok)
                {
                    const json = await notif.json();
                    throw new Error(json?.error?.message ?? json?.message ??  "The Fetch Request for Notif Failed");
                }
            }catch (err: any)
            {
                console.log("[notif failed]:" + err.message);
            }
        }

        return update;
    }

    async unlistProduct(id: string, ph_id: string) : Promise<{}>
    {
        const lp_check = await this.prisma.listed_products.findUnique({
            where: { id: id, ph_id: ph_id },
            select: {
                products: {
                    select: {
                        name: true
                    }
                },
                pharmacies: {
                    select: {
                        name: true
                    }
                }
            }
        });

        if (!lp_check)
            throw new NotFoundException("The Product Is Not Listed");


        try{

            const notif = await fetch("http://notifications:4040/notifications/internal/broadcast",
                {
                    method: 'post',
                    headers: { "x-internal-secret": process.env.INTERNAL_SECRET_NOTIF ?? "",
                        "Content-Type": "application/json"
                     },
                    body: JSON.stringify({ prId: id, message: `${lp_check.products?.name} Is Not Available Anymore In ${lp_check.pharmacies?.name}`})
        });

            if (!notif.ok)
            {
                const json = await notif.json();
                throw new Error(json?.error?.message ?? json?.message ??  "The Fetch Request for Notif Failed");
            }
        }catch (err: any)
        {
            console.log("[notif failed]:" + err.message);
        }

        
        await this.prisma.listed_products.delete({
            where: {
                id: id,
                ph_id: ph_id
            }
        })
        
        try {
            const response = await fetch(`${process.env.ADMIN_CONTAINER_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
            const data = await response.json()
            console.log(data.message)
        } catch(error) {
            console.log('[NOTIFY ANALITYCS ERROR]', error)
        }
        
        return {}
    }

    async exportfile(res: Response, type: string, id: string)
    {
        const rows = await this.prisma.listed_products.findMany({
                where: { ph_id: id,},
                select: {
                    products: {
                        select: {
                            name: true,
                            form: true,
                            dosage: true,
                            category: true,
                            ppm_price: true,
                            verified: true
                        },
                    },
                    in_stock: true,
                    quantity: true,
                },
                orderBy: { products: {
                    name: 'asc'
                }}
        });

        const formatted_row = rows.map(row => ({
            name: row.products?.name ?? '',
            form: row.products?.form ?? '',
            dosage: row.products?.dosage ?? '',
            category: row.products?.category ?? '',
            ppm_price: row.products?.ppm_price ?? '',
            verified: row.products?.verified ?? '',
            in_stock: row.in_stock ?? '',
            quantity: row.quantity ?? '',
        }));
        
        if (type == 'csv')
        {
            const buff = await csv.writeToBuffer(formatted_row, { headers: true });
    
            res.set({
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="products.csv"`,
            });
            return new StreamableFile(buff);
        }
        else
        {
            const workbook = new excel.Workbook();
            const sheet = workbook.addWorksheet('Listed Products');

            const keys = [...new Set(formatted_row.flatMap((row) => Object.keys(row)))];

            sheet.columns = keys.map((key) => ({ header: key, key: key, width: 20 }));;

            sheet.addRows(formatted_row);

            sheet.getRow(1).font = { bold: true };

            const buff = await workbook.xlsx.writeBuffer();
    
            res.set({
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="products.xlsx"`,
            });
            return new StreamableFile(new Uint8Array(buff));
        }
    }

    async insert_data(products: (Product | undefined)[], ph_id: string)
    {
        const exist_product = await this.prisma.products.findMany({
            where: { name: { in: products.map(p => ( p?.name )).filter((name): name is string => !!name) }}
        })

        const insert = exist_product.map(ep => ({
            pr_id : ep.pr_id,
            quantity: products.find(p => p?.name === ep.name)?.quantity,
            inStock: products.find(p => p?.name === ep.name)?.inStock,
        }));

        await this.prisma.$transaction(
            insert.map((item) => 
                this.prisma.listed_products.upsert({
                    where: {
                        ph_id_pr_id: {
                        ph_id: ph_id,
                        pr_id: item.pr_id,
                    }},
                    create:
                    {
                        ph_id: ph_id,
                        pr_id: item.pr_id,
                        quantity: item.quantity ?? undefined,
                        in_stock: item.inStock
                    },
                    update:
                    {
                        quantity: item.quantity ?? undefined,
                        in_stock: item.inStock
                    }
                })
            )
        )
    }

    async import_data(req: Request, file_id: string, ph_id: string)
    {
        const access_token = req.cookies['access_token'];

        const get_file = await fetch(`http://upload:9000/private-file/${file_id}`, {
            headers: { Cookie: `access_token=${access_token}` }
        });

        if (!get_file.ok)
            throw new NotFoundException('Upload Failed, The File Is Not Found');

        const type = get_file.headers.get('Content-type');
        if (!type)
            throw new BadRequestException('file type is not specified');
        
        const buff = await get_file.arrayBuffer();

        try
        {
            const delete_file = await fetch(`http://upload:9000/file/${file_id}`, {
                headers: { Cookie: `access_token=${access_token}`},
                method: 'DELETE'
            })

            if (!delete_file.ok)
                throw new Error("Failed To Delete File");
        } catch(err: any)
        {
            console.error("[upload deletion of file failed]:", err.message)
        }

        if (check_ext_type(type) == 'csv')
        {
            const data : Product[] = await parse_csv(Buffer.from(buff));

            await this.insert_data(data, ph_id);
        }
        else if (check_ext_type(type) == 'xlsx')
        {
            const data : (Product | undefined)[] = await parse_xlsx(buff);

            await this.insert_data(data, ph_id);
        }
        else
            throw new BadRequestException('Invalid File Type');


        try {
            await fetch(`${process.env.ADMIN_CONTAINER_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {
            console.log('[NOTIFY ANALITYCS ERROR]', error)
        }

    }

    async delete_all(id: string)
    {
        await this.prisma.listed_products.deleteMany({
            where: {ph_id: id}
        });

        try {
            await fetch(`${process.env.ADMIN_CONTAINER_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {
            console.log('[NOTIFY ANALITYCS ERROR]', error)
        }

        return {};
    }
}
