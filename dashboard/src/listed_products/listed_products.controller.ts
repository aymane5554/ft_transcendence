import { Controller, Get, Post, Patch, Body, Param, Query, HttpStatus, HttpCode, Delete } from '@nestjs/common';
import { ListedProductsService } from './listed_products.service'
import { list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from '../listed_products/DTO/list_product.dto'

@Controller('listed_products')
export class ListedProductsController {
    constructor(private ListedProductsService: ListedProductsService) { }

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
    
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async list_products(@Body() lproduct: list_product_dto)
    {
        return this.ListedProductsService.list_products(lproduct);
    }

    @Patch('/:id')
    @HttpCode(HttpStatus.OK)
    async UpdateListedProduct(@Param(':id') id: string, @Body() body: UpdateListedProduct_dto)
    {
        return this.ListedProductsService.UpdateListedProduct(id, body);
    }

    @Delete('/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async unlistProduct(@Param('id') id: string)
    {
        return this.ListedProductsService.unlistProduct(id);
    }
}