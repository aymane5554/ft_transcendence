import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { readFileSync } from 'fs'
import { PrismaService } from '../prisma/prisma.service';

const privateKey = readFileSync(__dirname + '/../../src/keys/private.key', 'utf-8');
console.log('KEY LENGTH:', privateKey.length);

@Module({
	imports: [
		JwtModule.register({
			privateKey: readFileSync(__dirname + '/../../src/keys/private.key', 'utf-8'),
			publicKey: readFileSync(__dirname + '/../../src/keys/public.key', 'utf-8'),
			signOptions: {algorithm: 'RS256', expiresIn: '1d'}
		})
	],
	controllers: [AuthController],
	providers: [AuthService, PrismaService]
})
export class AuthModule {}
