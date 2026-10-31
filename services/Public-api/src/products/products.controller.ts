import { Controller, Get, HttpCode, HttpStatus, Param, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Products_query_dto, Products_query_search_dto } from './DTO/products.dto';

@Controller('products')
export class ProductsController {
    
    constructor(private readonly ProductService: ProductsService){}

    @Get()
    @HttpCode(HttpStatus.OK)
    getProducts(@Query() query: Products_query_dto)
    {
        return this.ProductService.getProduct(query);
    }
    
    @Get("search")
    @HttpCode(HttpStatus.OK)
    getProductssearch(@Query() query: Products_query_search_dto)
    {
        return this.ProductService.getProductsearch(query);
    }

    @Get("/:id")
    @HttpCode(HttpStatus.OK)
    getProductsbyid(@Param('id') id: string)
    {
        return this.ProductService.getProductsByid(id);
    }
}
