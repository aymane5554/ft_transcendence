import { Controller, Get, Post, Patch, Body, Param, Query, HttpStatus, HttpCode, Delete, Res, Req } from '@nestjs/common';
import { ListedProductsService } from './listed_products.service'
import { exportdto, filters_query__dto, list_product_dto, table_product_query__dto, UpdateListedProduct_dto } from './DTO/list_product.dto'
import { currentUser } from '../Decorators/jwtPayload.decorator';
import type { Response, Request } from 'express';
import { Public } from '../Decorators/Public.decorator';
import pLimit from 'p-limit';

const import_limit = pLimit(30);

@Controller('listed_products')
export class ListedProductsController {
    constructor(private ListedProductsService: ListedProductsService) { }

    @Get()
    GetListedProducts(@currentUser('ph_id') id: string)
    {
        return this.ListedProductsService.GetListedProducts(id);
    }

    @Get('Table_Product')
    Table_Product(@Query() query: table_product_query__dto, @currentUser('ph_id') id: string)
    {
        return this.ListedProductsService.Table_Product(query, id);
    }

    @Public()
    @Get('public_Table_Product/:id')
    public_Table_Product(@Query() query: table_product_query__dto, @Param('id') id: string)
    {
        return this.ListedProductsService.Public_Table_Product(query, id);
    }
    
    @Post()
    @HttpCode(HttpStatus.CREATED)
    list_products(@currentUser('ph_id') id: string,@Body() lproduct: list_product_dto)
    {
        return this.ListedProductsService.list_products(id, lproduct);
    }

    @Patch(":id")
    @HttpCode(HttpStatus.OK)
    UpdateListedProduct(@Param('id') id: string, @Body() body: UpdateListedProduct_dto, @currentUser('ph_id') ph_id: string)
    {
        return this.ListedProductsService.UpdateListedProduct(id, body, ph_id);
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    unlistProduct(@Param("id") id :string, @currentUser('ph_id') ph_id: string)
    {
        return this.ListedProductsService.unlistProduct(id, ph_id);
    }

    @Delete("")
    @HttpCode(HttpStatus.NO_CONTENT)
    delete_all(@currentUser('ph_id') id: string)
    {
        return this.ListedProductsService.delete_all(id);
    }

    @Get('export/:type')
    @HttpCode(HttpStatus.OK)
    exportcsv(@Res({ passthrough: true }) res: Response, @Param() param: exportdto, @currentUser('ph_id') id: string, @Query() queries: filters_query__dto)
    {
        return this.ListedProductsService.exportfile(res, param.type, id, queries);
    }

    @Get('import/:id')
    @HttpCode(HttpStatus.OK)
    import(@Req() req: Request, @Param('id') id: string, @currentUser('ph_id') ph_id: string)
    {
        return import_limit(() => this.ListedProductsService.import_data(req, id, ph_id));
    }
}