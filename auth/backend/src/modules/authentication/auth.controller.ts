import { Controller, Req, Res, Get, Post, Body } from '@nestjs/common';
import type { Response } from 'express';
import { login_dto, register_dto } from './auth.dto'
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
	constructor( private auth_service: AuthService ) {}

	@Post('/register')
	async register_user(@Body() dto:register_dto, @Res() response: Response) {
		await this.auth_service.register_users(dto)
		return response.status(201).json({ message: 'user registered successfully' })
	}

	@Post('/login')
	async login_user(@Body() dto: login_dto, @Res() response: Response){
		// console.log(dto)
		await this.auth_service.login_users(dto)
		// return response.status(200).json({ access_token: token, message: 'user logged successfully' })
		return response.status(200).json({ message: 'user logged successfully' })
	}

	@Get('/login')
	async login_page(@Res() response: Response) {
		return response.status(200).json({ message: 'success' })
	}

}