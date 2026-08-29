import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ListedProductsModule } from './listed_products/listed_products.module';
import { PharmaciesStandardHoursModule } from './pharmacies_standard_hours/pharmacies_standard_hours.module';
import { PharmaciesGuardModule } from './pharmacies_guard/pharmacies_guard.module';
import { JwtModule } from '@nestjs/jwt';
import { readFileSync } from 'fs';
import * as path from 'path';

@Module({
    imports: [ConfigModule.forRoot({
        envFilePath: '../../.env',
    }), JwtModule.register({
        publicKey: readFileSync(path.join(process.cwd(), '../keys/public.key'))
    }), PrismaModule, ListedProductsModule, PharmaciesStandardHoursModule, PharmaciesGuardModule],
})
export class AppModule {}
