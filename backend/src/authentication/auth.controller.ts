import { Controller, Req, Res, Get, Post, Body, UseGuards } from '@nestjs/common';
import type { Response, Request } from 'express';
import { login_dto, register_dto } from './auth.dto'
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
	constructor( private auth_service: AuthService ) {}

	@Post('/register')
	async register_user(@Body() dto:register_dto, @Res() response: Response) {
		await this.auth_service.register_users_service(dto)
		return response.status(201).json({ message: 'user registered successfully' })
	}

	@Post('/login')
	async login_user(@Body() dto: login_dto, @Res() response: Response){
		const token: string = await this.auth_service.login_users_service(dto)
		return response.status(200).json({ access_token: token, message: 'user logged successfully' })
	}

	@Get('/login')
	@UseGuards(AuthGuard)
	async login_page(@Req() request: Request, @Res() response: Response) {
		console.log(request.headers.authorization)
		return response.status(200).json({ message: 'hello nigga' })
	}
}