import { Body, Param, Query, NotFoundException } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from '../listed_products/DTO/list_product.dto'
import { listed_products } from '@prisma/client';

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
                quantity: lproduct.quantity
            }
        });

        return {
            success: true,
            timestamp: new Date().toISOString(),
            data: insert
        };
    }


    //use id in token!!!
    async Table_Product(@Query() query: table_product_query__dto, id: string)
    {
        const data =  await this.prisma.listed_products.findMany({
            where: { ph_id: id },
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
                        ppm_price: true
                    } 
                },
                in_stock: true,
                quantity: true,
            }
        })

        const flatobj = data.map(item => {
            const { products, quantity, ...rest } = item;
            
            const squantity = quantity ?? 0;

            let statusVariant = 'danger';
            let status = 'OUT OF STOCK';
            

            if (squantity > 10)
            {
                statusVariant = 'success';
                status = 'IN STOCK';
            }
            else if (squantity <= 10 && squantity > 0)
            {
                statusVariant = 'neutral';
                status = 'LOW STOCK';
            }


            return {
                ...rest,
                statusVariant,
                status,
                ...products
            }
        });

        return {
            success: true,
            timestamp: new Date().toISOString(),
            data: flatobj
        };
    }

    async GetListedProducts(id: string): Promise<{ success: boolean; timestamp: string; data: listed_products[] }>
    {
        const rows = await this.prisma.listed_products.findMany({
            where: { ph_id: id }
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

        const in_stock = body.quantity > 0 ? true : false;

        const update = await this.prisma.listed_products.update({
            where: { id: id },
            data: {
                quantity: body.quantity,
                in_stock: in_stock
            }
        })

        return {
            success: true,
            timestamp: new Date().toISOString(),
            data: update
        }
    }

    async unlistProduct(lpid: string)
    {
        console.log("lpid: " + lpid)

        const lp_check = await this.prisma.listed_products.findUnique({
            where: { id: lpid }
        });

        if (!lp_check)
            throw new NotFoundException("The Product Is Not Listed");

        await this.prisma.listed_products.delete({
            where: {
                id: lpid
            }
        })

        return {}
    }
}
