import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query } from '@nestjs/common';
import type { Response, Request } from 'express';
import { login_dto, register_dto, forgot_password_dto, reset_password_dto } from './auth.dto'
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
	constructor( private auth_service: AuthService ) {}

	@Post('/register')
	async register_user(@Body() dto:register_dto, @Res() response: Response) {
		return await this.auth_service.register_users_service(dto, response)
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
		return response.status(200).send()
	}

	@Get('/signup')
	@UseGuards(AuthGuard)
	async signup_page(@Req() request: Request, @Res() response: Response) {
		console.log(request.headers.authorization)
		return response.status(200).send()
	}

	@Post('/forgot-password')
	async forget_password(@Body() dto:forgot_password_dto, @Res() response: Response) {
		return await this.auth_service.forget_password_service(dto, response)
	}

	@Get('/reset-token-validator')
	async check_reset_password_token(@Query('token') token: string, @Res() response: Response) {
		return await this.auth_service.check_reset_password_token_service(token, response)
	}

	@Patch('reset-password')
	async reset_password(@Body() dto:reset_password_dto, @Res() response: Response) {
		return await this.auth_service.reset_password_service(dto, response)
	}
}