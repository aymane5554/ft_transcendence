import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsController } from './products/products.controller';
import { ListedProductsController } from './listed_products/listed_products.controller';
import { PharmaciesController } from './pharmacies/pharmacies.controller';
import { PharmaciesStandardHoursController } from './pharmacies_standard_hours/pharmacies_standard_hours.controller';

@Module({
    controllers: [ProductsController, ListedProductsController, PharmaciesController, PharmaciesStandardHoursController, ],
    imports: [ConfigModule.forRoot({
        envFilePath: '../../.env',
    }), PrismaModule],
})
export class AppModule {}
