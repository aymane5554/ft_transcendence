import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ListedProductsModule } from './listed_products/listed_products.module';
import { PharmaciesStandardHoursModule } from './pharmacies_standard_hours/pharmacies_standard_hours.module';
import { PharmaciesGuardModule } from './pharmacies_guard/pharmacies_guard.module';
import { JwtModule } from '@nestjs/jwt';
import { readFileSync } from 'fs';
import * as path from 'path';
import { authGuard } from './auth.guard';
import { APP_GUARD } from '@nestjs/core';
import { OverviewModule } from './overview/overview.module';
import { GuardModule } from './guard/guard.module';
import { ProductModule } from './product/product.module';
import { RedisService } from './redis/redis.service';


@Module({
    imports: [ConfigModule.forRoot({
        envFilePath: '../.env',
    }), JwtModule.register({
        publicKey: readFileSync(path.join(process.cwd(), '../keys/public-key.pem')),
        verifyOptions: { algorithms: ['RS256'] }
    }), PrismaModule, ListedProductsModule, PharmaciesStandardHoursModule, PharmaciesGuardModule, OverviewModule, GuardModule, ProductModule],
    providers: [{
        provide: APP_GUARD,
        useClass: authGuard
    }, RedisService],
})
export class AppModule {}
