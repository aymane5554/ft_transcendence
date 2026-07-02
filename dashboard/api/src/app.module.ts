import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsController } from './products/products.controller';
import { ListedProductsController } from './listed_products/listed_products.controller';

@Module({
    controllers: [AppController, ProductsController, ListedProductsController, ],
    providers: [AppService],
    imports: [ConfigModule.forRoot({
        envFilePath: '../../.env',
    }), PrismaModule],
})
export class AppModule {}
