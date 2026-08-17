import { Controller, Get, Post, Res, Body, Param, Query, ConflictException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import type { Response } from 'express';
import { ListedProductsService } from './listed_products.service'
import { list_product_dto, table_product_query__dto } from '../listed_products/DTO/list_product.dto'

@Controller('listed_products')
export class ListedProductsController {

    constructor(private ListedProductsService: ListedProductsService) { }

    @Post()
    async list_products(@Body() lproduct: list_product_dto, @Res() res: Response)
    {
        this.ListedProductsService.list_products(lproduct, res);
    }

    @Get()
    async GetListedProducts(@Res() res: Response)
    {
        this.ListedProductsService.GetListedProducts(res);
    }

    //TODO add auth middlewire
    @Get('Table_Product/:id')
    async Table_Product(@Res() res: Response, @Query() query: table_product_query__dto, @Param('id') id: string)
    {
        this.ListedProductsService.Table_Product(res, query, id);
    }

    // @Patch('/:id')

}