import { Body, Param, Query, NotFoundException } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from '../listed_products/DTO/list_product.dto'
import { listed_products } from '@prisma/client';
import { bindCallback } from 'rxjs';

@Injectable()
export class ListedProductsService {
    constructor(private prisma: PrismaService) {}
    
    async list_products(id: string, @Body() lproduct: list_product_dto): Promise<{ success: boolean; timestamp: string;  data: listed_products }>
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

        return {
            success: true,
            timestamp: new Date().toISOString(),
            data: insert
        };
    }



    async Table_Product(@Query() query: table_product_query__dto, id: string)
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
                orderBy: { products: {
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
            success: true,
            timestamp: new Date().toISOString(),
            totalpages: totalPages,
            data: flatobj
        };
    }

    async GetListedProducts(id: string): Promise<{ success: boolean; timestamp: string; data: listed_products[] }>
    {
        const rows = await this.prisma.listed_products.findMany({
            where: { ph_id: id },
        });

        return {
            success: true,
            timestamp: new Date().toISOString(),
            data: rows
        };
    }

    //pharmacy id from token
    async UpdateListedProduct(id: string, body: UpdateListedProduct_dto): Promise<{ success: boolean; timestamp: string; data: listed_products }>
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
                in_stock: body.quantity > 0 ? true : false
            }
        })

        return {
            success: true,
            timestamp: new Date().toISOString(),
            data: update
        }
    }

    async unlistProduct(id: string)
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
}
