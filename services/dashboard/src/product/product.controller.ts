import { Body, Controller, Get, HttpCode, HttpStatus, Query, Post } from '@nestjs/common';
import { ProductService } from './product.service';
import { products_dto } from './DTO/product.dto';

@Controller('product')
export class ProductController {

    constructor(private productservice: ProductService) {}

    @Get("/search")
    async search(@Query("q") query: string)
    {
        return this.productservice.search(query);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    add_product(@Body() body: products_dto)
    {
        return this.productservice.add_product(body);
    }
}
