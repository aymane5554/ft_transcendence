import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query, HttpCode } from '@nestjs/common'
import type { Response, Request } from 'express'
import { login_dto, register_dto, forgot_password_dto, reset_password_dto, update_google_user_dto, code_2fa_dto } from '../dto/auth.dto'
import { AuthService } from './auth.service'
import { JWTGuard } from '../guards/jwt.guard'
import { OnbroadingJWTGuard } from '../guards/onbroading-jwt.guard'
import { GoogleOAuthGuard } from '../guards/google-oauth.guard'
import { JWT2faGuard } from '../guards/2fa-jwt.guard'

@Controller('auth')
export class AuthController {
	constructor( private auth_service: AuthService ) {}

	@Get('/verify-token')
	@UseGuards(JWTGuard)
	async verify_token() { return { message: 'token valid' } }

	@Get('/verify-onbroading-token')
	@UseGuards(OnbroadingJWTGuard)
	async onbroading_page() { return { message: 'token valid' } }

	@Get('/verify-reset-password-token')
	async reset_password_token(@Query('token') token: string) {
		return await this.auth_service.reset_password_token_service(token)
	}

	@Post('/login')
	async login_user(@Body() dto: login_dto, @Res() response: Response){
		return await this.auth_service.login_users_service(dto, response)
	}

	@Post('/register')
	@HttpCode(201)
	async register_user(@Body() dto:register_dto) {
		return await this.auth_service.register_users_service(dto)
	}

	@Post('/forgot-password')
	async forget_password(@Body() dto:forgot_password_dto) {
		return await this.auth_service.forget_password_service(dto)
	}

	@Patch('/onbroading')
	async update_google_user(@Body() dto: update_google_user_dto, @Req() request: Request, @Res() response: Response) {
		return await this.auth_service.update_google_user_service(dto, request, response)
	}

	@Patch('/reset-password')
	async reset_password(@Body() dto:reset_password_dto) {
		return await this.auth_service.reset_password_service(dto)
	}

	@Get('/google')
	@UseGuards(GoogleOAuthGuard)
	async google_auth() {}

	@Get('/google/callback')
	@UseGuards(GoogleOAuthGuard)
	async google_auth_redirect(@Req() request: Request, @Res() response: Response) {
		return await this.auth_service.google_auth_redirect_service(request, response)
	}

	@Get('/logout')
	async logout_user(@Req() request: Request, @Res() response: Response) {
		return await this.auth_service.logout_user_service(request, response)
	}

	@Get('/send-2fa-code')
	@UseGuards(JWT2faGuard)
	async send_2fa_code(@Req() request: Request) {
		return await this.auth_service.send_2fa_code_service(request)
	}

	@Post('/verify-2fa')
	@UseGuards(JWT2faGuard)
	async verify_2fa(@Body() dto: code_2fa_dto, @Req() request: Request, @Res() response: Response) {
		return await this.auth_service.verify_2fa_code_service(dto, request, response)
	}

}
