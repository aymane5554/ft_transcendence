import { Body, Query, NotFoundException, StreamableFile, BadRequestException } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { filters_query__dto, list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from './DTO/list_product.dto'
import { listed_products } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import * as csv from 'fast-csv';
import type { Response, Request } from 'express';
import * as excel from 'exceljs';

const check_ext_type = (content_type: string | null): 'csv' | 'xlsx' | null => {
    const t = (content_type ?? '').trim().toLowerCase();

    if (
        t.startsWith('application/vnd.openxmlformats-officedocument.spreadsheetml') ||
        t.startsWith('application/vnd.ms-excel.sheet.macroenabled')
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

interface Product {
    name: string;
    quantity: number;
}

const REQUIRED_HEADERS = ['name', 'quantity'];

const norm = (h: unknown) => String(h ?? '').trim().toLowerCase();
const normalize = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

function to_str(v: any): string {
    return v == null ? '' : String(v).trim();
}

function to_number(v: any): number {
    if (typeof v === 'number') return v;
    if (typeof v === 'string') {
        const s = v.replace(/["'\s]/g, '');
        return s === '' ? NaN : Number(s);
    }
    return NaN;
}

function missing_headers(found: string[]): string[] {
    return REQUIRED_HEADERS.filter(h => !found.includes(h));
}

function product_error(p: Product): string | null {
    if (!p.name)
        return 'name is empty';
    if (!Number.isInteger(p.quantity) || p.quantity < 0)
        return 'quantity must be a non-negative integer';
    return null;
}

function parse_csv(buff: Buffer): Promise<Product[]> {
    return new Promise((resolve, reject) => {
        const products: Product[] = [];
        let rowNo = 0;

        csv.parseString<any, Product>(buff.toString('utf-8').replace(/^\uFEFF/, ''), {
        headers: (hs: string[]) => hs.map(norm),
        trim: true,
        ignoreEmpty: true,
        })
        .on('headers', (hs: string[]) => {
            const missing = missing_headers(hs.map(norm));
            if (missing.length)
            reject(new BadRequestException(`Missing required columns: ${missing.join(', ')}`));
        })
        .transform((row: any): Product => ({
            name: to_str(row.name),
            quantity: to_number(row.quantity),
        }))
        .on('error', reject)
        .on('data', (p: Product) => {
            rowNo++;
            const err = product_error(p);
            if (err)
            return reject(new BadRequestException(`Row ${rowNo + 1}: ${err}`));
            products.push(p);
        })
        .on('end', () => resolve(products));
    });
}

async function parse_xlsx(buff: ArrayBuffer): Promise<Product[]> {
    const workbook = new excel.Workbook();
    await workbook.xlsx.load(buff);

    const sheet = workbook.worksheets[0];
    if (!sheet)
        throw new BadRequestException('Worksheet not found');

    const cols: Record<string, number> = {};
    sheet.getRow(1).eachCell((cell, colNumber) => {
        cols[norm(cell.text)] = colNumber;
    });

    const missing = missing_headers(Object.keys(cols));
    if (missing.length)
        throw new BadRequestException(`Missing required columns: ${missing.join(', ')}`);

    const products: Product[] = [];

    sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const name = to_str(row.getCell(cols.name).text);
        const rawQty = to_str(row.getCell(cols.quantity).text);

        if (!name && !rawQty) return;

        const p: Product = { name, quantity: to_number(rawQty) };
        const err = product_error(p);
        if (err)
        throw new BadRequestException(`Row ${rowNumber}: ${err}`);

        products.push(p);
    });

    return products;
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

        try {
            await fetch(`${process.env.INTERNAL_ADMIN_URL}/admin/analytics`, {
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
                const notif = await fetch(`${process.env.INTERNAL_NOTIF_URL}/notifications/internal/broadcast`,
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
        
        await this.prisma.listed_products.delete({
            where: {
                id: id,
                ph_id: ph_id
            }
        })
        
        try {
            const response = await fetch(`${process.env.INTERNAL_ADMIN_URL}/admin/analytics`, {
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
    

    async exportfile(res: Response, type: string, id: string, queries: filters_query__dto)
    {
        const search = queries.q || "";
        const sortby = queries.sortby ?? 'name';
        const sortorder = queries.sortorder ?? 'asc'
        const instock = queries.instock ?? undefined;
        const unverfied = queries.unverfied ?? true;

        const rows = await this.prisma.listed_products.findMany({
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
                orderBy: sortby === 'updated_at' ? { [sortby] : sortorder } : { products: {
                    [sortby]: sortorder
                }}
        });

        if (!rows.length)
        {
            if (search || instock !== undefined || unverfied === false)
                throw new BadRequestException("No products match your filters");
            throw new BadRequestException("You Don't Have Any listed Products");
        }

        const formatted_row = rows.map(row => ({
            name: row.products?.name ?? '',
            form: row.products?.form ?? '',
            dosage: row.products?.dosage ?? '',
            category: row.products?.category ?? '',
            ppm_price: row.products?.ppm_price ?? '',
            verified: row.products?.verified ?? '',
            in_stock: row.in_stock ?? '',
            quantity: row.quantity ?? 0,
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

            sheet.columns = keys.map((key) => ({ header: key, key: key, width: 20 }));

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

    async insert_data(products: Product[], ph_id: string)
    {
        if (!products.length)
            throw new BadRequestException('No Products Found In The File');

        const qty_by_name = new Map<string, number>();
        for (const p of products)
            qty_by_name.set(normalize(p.name), p.quantity);

        const all_products = await this.prisma.products.findMany({
            select: { pr_id: true, name: true }
        });

        const matched = new Set<string>();

        const insert = all_products.flatMap(ep => {
            const key = normalize(ep.name);
            const quantity = qty_by_name.get(key);
            if (quantity === undefined) return [];

            matched.add(key);
            return [{ pr_id: ep.pr_id, quantity, inStock: quantity > 0 }];
        });

        await this.prisma.$transaction(
            insert.map((item) =>
                this.prisma.listed_products.upsert({
                    where: {
                        ph_id_pr_id: {
                            ph_id: ph_id,
                            pr_id: item.pr_id,
                        }
                    },
                    create:
                    {
                        ph_id: ph_id,
                        pr_id: item.pr_id,
                        quantity: item.quantity,
                        in_stock: item.inStock
                    },
                    update:
                    {
                        quantity: item.quantity,
                        in_stock: item.inStock
                    }
                })
            )
        );

        return {
            imported: insert.length,
            skipped: qty_by_name.size - matched.size,
        };
    }

    async import_data(req: Request, file_id: string, ph_id: string)
    {
        const access_token = req.cookies['access_token'];

        const get_file = await fetch(`${process.env.INTERNAL_UPLOAD_URL}/private-file/${file_id}`, {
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
            const delete_file = await fetch(`${process.env.INTERNAL_UPLOAD_URL}/file/${file_id}`, {
                headers: { Cookie: `access_token=${access_token}`},
                method: 'DELETE'
            })

            if (!delete_file.ok)
                throw new Error("Failed To Delete File");
        } catch(err: any)
        {
            console.error("[upload deletion of file failed]:", err.message)
        }

        const kind = check_ext_type(type);
        let result: { imported: number; skipped: number };

        if (kind === 'csv')
            result = await this.insert_data(await parse_csv(Buffer.from(buff)), ph_id);
        else if (kind === 'xlsx')
            result = await this.insert_data(await parse_xlsx(buff), ph_id);
        else
            throw new BadRequestException('Invalid File Type');


        try {
            await fetch(`${process.env.INTERNAL_ADMIN_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {
            console.log('[NOTIFY ANALITYCS ERROR]', error)
        }

        return result;
    }

    async delete_all(id: string)
    {
        await this.prisma.listed_products.deleteMany({
            where: {ph_id: id}
        });

        try {
            await fetch(`${process.env.INTERNAL_ADMIN_URL}/admin/analytics`, {
                method: 'POST',
                headers: { 'send-analytics-key': `${process.env.SEND_ANALYTICS_KEY}` }
            })
        } catch(error) {
            console.log('[NOTIFY ANALITYCS ERROR]', error)
        }

        return {};
    }
}
