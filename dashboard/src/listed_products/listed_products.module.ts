import { Module } from '@nestjs/common';
import { ListedProductsController } from './listed_products.controller';
import { ListedProductsService } from './listed_products.service';

@Module({
    controllers: [ListedProductsController],
    providers: [ListedProductsService]
})
export class ListedProductsModule {}
