import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { OpenPharmaciesModule } from './open-pharmacies/open-pharmacies.module';

@Module({
  imports: [ ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: '../.env',
  }), PrismaModule, ProductsModule, OpenPharmaciesModule],
})
export class AppModule {}
