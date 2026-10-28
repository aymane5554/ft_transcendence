import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { OpenPharmaciesModule } from './open-pharmacies/open-pharmacies.module';
import { apiGuard } from './apiGuard';
import { APP_GUARD } from '@nestjs/core';
import { tokenThrottlerguard } from './throttlerGuard';
import { ThrottlerModule } from '@nestjs/throttler'
import { RedisService } from './redis/redis.service';

@Module({
  imports: [ ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: '../.env',
  }),
  ThrottlerModule.forRoot([{
      ttl: 30000,
      limit: 8,
  }]),
  PrismaModule, ProductsModule, OpenPharmaciesModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: apiGuard
    },
    {
      provide: APP_GUARD,
      useClass: tokenThrottlerguard
    },
    RedisService
  ]
})
export class AppModule {}
