import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './modules/authentication/auth.controller';
import { AuthService } from './modules/authentication/auth.service';
import { PrismaService } from './modules/prisma/prisma.service';

@Module({
  imports: [],
  controllers: [AppController, AuthController],
  providers: [AppService, AuthService, PrismaService],
})

export class AppModule {}
