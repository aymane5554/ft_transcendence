import { Controller, Req, Res, Get, Post, HttpCode, Body } from '@nestjs/common';
import type { Response, Request, response } from 'express';
import { login_dto, register_dto } from './auth.dto'
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
	constructor(private readonly auth_service: AuthService) {}

	@Post('/register')
	async register_user(@Body() dto:register_dto, @Res() response: Response): Promise<Response> {
		await this.auth_service.register_users(dto)
		return response.status(201).json({ message: 'user registered successfully' })
	}

	@Post('/login')
	async login_user(@Body() dto: login_dto, @Res() response: Response): Promise<Response> {
		const token: string = await this.auth_service.login_users(dto)
		return response.status(200).json({ access_token: token, message: 'user logged successfully' })
	}

	@Post('/tokenverify')
	async verify_token(@Req() request: Request, @Res() response: Response): Promise<Response> {
		
		return response.status(200).send()
	}
}