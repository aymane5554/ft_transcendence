import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service'
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    PrismaService,
    JwtModule.register({
    secret: process.env.JWT_PASSWORD,
    signOptions: { expiresIn: '4d' }
  })],
  controllers: [AuthController],
  providers: [AuthService]
})

export class AuthModule {}