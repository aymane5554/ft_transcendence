import { Body, Query, NotFoundException, StreamableFile, BadRequestException } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { exportdto, list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from './DTO/list_product.dto'
import { listed_products } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import * as csv from 'fast-csv';
import { flatten } from 'flat';
import type { Response, Request } from 'express';
import * as excel from 'exceljs';


const check_ext_type = (content_type: string): (string | null) => {
    if (content_type == 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        return 'xlsx';
    else if (content_type == 'text/csv; charset=utf-8')
        return 'csv';
    return null;
}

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

function parse_csv(buff: Buffer) : Promise<Product[]> {
    return new Promise((resolve, reject) => {
        const Products: Product[] = [];

        csv.parseString<RawProduct, Product>(buff.toString('utf-8'), {
            headers: true,
            trim: true,
            ignoreEmpty: true
        })
        .transform((row: RawProduct): Product => ({
            name: row.name,
            form: row.form,
            dosage: row.dosage,
            category: row.category,
            price: Number(row.ppm_price),
            verified: row.verified === 'true',
            inStock: row.in_stock === 'true',
            quantity: parseInt(row.quantity, 10),
        }))
        .validate((p: Product) => !Number.isNaN(p.price) && !Number.isNaN(p. quantity))
        .on('error', reject)
        .on('data', (p: Product) => Products.push(p))
        .on('end', () => resolve(Products));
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
                    ...(search && {
                        products:
                        {
                            name:{
                                contains: search,
                                mode: "insensitive"
                            }
                        }
                    }),
                    in_stock: instock,
                    ...(unverfied === false && {
                        products: { verified: true }
                    })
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
                    ...(search && {
                        products:
                        {
                            name:{
                                contains: search,
                                mode: "insensitive"
                            }
                        }
                    }),
                    in_stock: instock,
                    ...(unverfied === false && {
                        products: { verified: true }
                    })
                 }
            })
        ])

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

    //pharmacy id from token
    async UpdateListedProduct(id: string, body: UpdateListedProduct_dto): Promise<listed_products>
    {
        const lp_check = await this.prisma.listed_products.findUnique({
            where: { id: id }
        });

        if (!lp_check)
            throw new NotFoundException("The Product Is Not Listed");

        const update = await this.prisma.listed_products.update({
            where: { id: id },
            data: {
                quantity: body.quantity,
                in_stock: body.quantity > 0 ? true : false,
                updated_at: new Date()
            }
        })

        return update;
    }

    async unlistProduct(id: string) : Promise<{}>
    {
        const lp_check = await this.prisma.listed_products.findUnique({
            where: { id: id}
        });

        if (!lp_check)
            throw new NotFoundException("The Product Is Not Listed");

        await this.prisma.listed_products.delete({
            where: {
                id: id
            }
        })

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
        
        const flattend_rows = rows.map(row => (flatten(row) as Record<string, any>));

        const formatted_row: RawProduct[] = flattend_rows.map(frows => ({
            name: frows['products.name'],
            form: frows['products.form'],
            dosage: frows['products.dosage'],
            category: frows['products.category'],
            ppm_price: frows['products.ppm_price'],
            verified: frows['products.verified'],
            in_stock: frows['in_stock'],
            quantity: frows['quantity']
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

    // async import_data(req: Request, file_id: string, ext_type: string, id: string)
    // {
    //     const access_token = req.cookies['access_token'];

    //     const get_file = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/private-file/${file_id}`, {
    //         headers: { Cookie: `access_token=${access_token}` }
    //     });

    //     if (!get_file.ok)
    //         throw new NotFoundException('Upload Failed, The File Is Not Found');

    //     const type = get_file.headers.get('Content-type');
    //     if (!type)
    //         throw new BadRequestException('file type is not specified');
        
    //     const buff = await get_file.arrayBuffer();

    //     if (check_ext_type(type) == 'csv')
    //     {
    //         const data : Product[] = await parse_csv(Buffer.from(buff));

    //         const insert = await this.prisma.$transaction([

    //             this.prisma.product
                
    //             this.prisma.listed_products.create({
    //                 data: {
                        
    //                 }
    //             })
    //         ])
    //     }
    //     else if (check_ext_type(type) == 'xlsx')
    //     {

    //     }
    // }
}
