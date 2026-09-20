import { Controller, Get, HttpCode, HttpStatus, Param, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { products } from '@prisma/client';
import { Products_query_dto } from './DTO/products.dto';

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
}
