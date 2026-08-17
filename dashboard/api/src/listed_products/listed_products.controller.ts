import { Controller, Get, Post, Res, Body, Param, Query, HttpStatus, HttpCode } from '@nestjs/common';
import type { Response } from 'express';
import { ListedProductsService } from './listed_products.service'
import { list_product_dto, table_product_query__dto } from '../listed_products/DTO/list_product.dto'

@Controller('listed_products')
export class ListedProductsController {

    constructor(private ListedProductsService: ListedProductsService) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async list_products(@Body() lproduct: list_product_dto)
    {
        return this.ListedProductsService.list_products(lproduct);
    }

    @Get()
    async GetListedProducts()
    {
        return this.ListedProductsService.GetListedProducts();
    }

    //TODO add auth middlewire
    @Get('Table_Product/:id')
    async Table_Product(@Query() query: table_product_query__dto, @Param('id') id: string)
    {
        return this.ListedProductsService.Table_Product(query, id);
    }

    // @Patch('/:id')
}