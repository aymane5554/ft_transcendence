import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query } from '@nestjs/common'
import type { Response, Request } from 'express'
import { login_dto, register_dto, forgot_password_dto, reset_password_dto, update_google_user_dto } from './auth.dto'
import { AuthService } from './auth.service'
import { JWTGuard } from './guards/jwt.guard'
import { OnbroadingJWTGuard } from './guards/onbroading-jwt.guard'
import { GoogleOAuthGuard } from './guards/google-oauth.guard'
import { ThrottlerGuard } from '@nestjs/throttler'

@Controller('auth')
export class AuthController {
	constructor( private auth_service: AuthService ) {}

	@Get('/login')
	@UseGuards(JWTGuard)
	async login_page(@Res() response: Response) {
		return response.status(200).json({ message: 'token valid' })
	}

	@Post('/login')
	async login_user(@Body() dto: login_dto, @Res() response: Response){
		return await this.auth_service.login_users_service(dto, response)
	}

	@Get('/register')
	@UseGuards(JWTGuard)
	async signup_page(@Res() response: Response) {
		return response.status(200).json({ message: 'token valid' })
	}
	
	@Post('/register')
	async register_user(@Body() dto:register_dto, @Res() response: Response) {
		return await this.auth_service.register_users_service(dto, response)
	}

	@Get('/home')
	@UseGuards(JWTGuard)
	async home_page(@Res() response: Response) {
		return response.status(200).json({ message: 'token valid' })
	}

	@Get('/forgot-password')
	@UseGuards(JWTGuard)
	async forgot_password_page(@Res() response: Response) {
		return response.status(200).json({ message: 'token valid' })
	}

	@Post('/forgot-password')
	@UseGuards(ThrottlerGuard)
	async forget_password(@Body() dto:forgot_password_dto, @Res() response: Response) {
		return await this.auth_service.forget_password_service(dto, response)
	}

	@Get('/onbroading')
	@UseGuards(OnbroadingJWTGuard)
	async onbroading_page(@Res() response: Response) {
		return response.status(200).json({ message: 'token valid' })
	}

	@Patch('/onbroading')
	async update_google_user(@Body() dto: update_google_user_dto, @Req() request: Request, @Res() response: Response) {
		return await this.auth_service.update_google_user_service(dto, request, response)
	}

	@Get('/reset-password')
	async reset_password_token(@Query('token') token: string, @Res() response: Response) {
		return await this.auth_service.reset_password_token_service(token, response)
	}

	@Patch('/reset-password')
	async reset_password(@Body() dto:reset_password_dto, @Res() response: Response) {
		return await this.auth_service.reset_password_service(dto, response)
	}

	@Get('/google')
	@UseGuards(GoogleOAuthGuard)
	async google_auth(@Req() request: Request) {}

	@Get('/google/callback')
	@UseGuards(GoogleOAuthGuard)
	async google_auth_redirect(@Req() request: Request, @Res() response: Response) {
		return await this.auth_service.google_auth_redirect_service(request, response)
	}

	@Post('/logout')
	async logout_user(@Req() request: Request, @Res() response: Response) {
		return await this.auth_service.logout_user_service(request, response)
	}
}
