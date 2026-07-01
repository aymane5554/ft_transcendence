import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { DashboardController } from './dashboard/dashboard.controller';
import { PrismaModule } from './prisma/prisma.module';
import { InternalController } from './internal/internal.controller';

@Module({
    controllers: [AppController, DashboardController, InternalController, ],
    providers: [AppService],
    imports: [ConfigModule.forRoot({
        envFilePath: '../../.env',
    }), PrismaModule],
})
export class AppModule {}
