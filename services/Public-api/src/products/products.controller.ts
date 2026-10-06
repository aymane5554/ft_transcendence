import { Body, Controller, Get, HttpCode, HttpStatus, Param, Query, Post } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Products_query_dto } from './DTO/products.dto';
import { products_dto } from './DTO/products.dto';

@Controller('products')
export class ProductsController {
    
    constructor(private readonly ProductService: ProductsService){}

    @Get()
    @HttpCode(HttpStatus.OK)
    getProducts(@Query() query: Products_query_dto)
    {
        return this.ProductService.getProduct(query);
    }

    @Get("/:id")
    @HttpCode(HttpStatus.OK)
    getProductsbyid(@Param('id') id: string)
    {
        return this.ProductService.getProductsByid(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    addProduct(@Body() body: products_dto)
    {
        return this.ProductService.addProduct(body);
    }
}
