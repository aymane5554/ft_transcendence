import { Controller, Get, Post, Patch, Body, Param, Query, HttpStatus, HttpCode, Delete } from '@nestjs/common';
import { ListedProductsService } from './listed_products.service'
import { list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from '../listed_products/DTO/list_product.dto'
import { currentUser } from 'src/Decorators/jwtPayload.decorator';

@Controller('listed_products')
export class ListedProductsController {
    constructor(private ListedProductsService: ListedProductsService) { }

    @Get()
    async GetListedProducts(@currentUser('ph_id') id: string)
    {
        return this.ListedProductsService.GetListedProducts(id);
    }
    
    //TODO add auth middlewire
    @Get('Table_Product')
    async Table_Product(@Query() query: table_product_query__dto, @currentUser('ph_id') id: string)
    {
        return this.ListedProductsService.Table_Product(query, id);
    }
    
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async list_products(@currentUser('ph_id') id: string,@Body() lproduct: list_product_dto)
    {
        return this.ListedProductsService.list_products(id, lproduct);
    }

    @Patch()
    @HttpCode(HttpStatus.OK)
    async UpdateListedProduct(@currentUser('ph_id') id: string, @Body() body: UpdateListedProduct_dto)
    {
        return this.ListedProductsService.UpdateListedProduct(id, body);
    }

    @Delete()
    @HttpCode(HttpStatus.NO_CONTENT)
    async unlistProduct(@currentUser('ph_id') id: string)
    {
        return this.ListedProductsService.unlistProduct(id);
    }
}