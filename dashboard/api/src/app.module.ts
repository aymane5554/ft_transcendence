import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsController } from './products/products.controller';
import { PharmaciesController } from './pharmacies/pharmacies.controller';
import { PharmaciesStandardHoursController } from './pharmacies_standard_hours/pharmacies_standard_hours.controller';
import { ListedProductsModule } from './listed_products/listed_products.module';

@Module({
    controllers: [ProductsController, PharmaciesController, PharmaciesStandardHoursController ],
    imports: [ConfigModule.forRoot({
        envFilePath: '../../.env',
    }), PrismaModule, ListedProductsModule],
})
export class AppModule {}
