import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query, HttpCode } from '@nestjs/common'
import type { Response, Request } from 'express'
import { loginDto, registerDto, forgotPasswordDto, resetPasswordDto, updateGoogleUserDto, code2faDto } from '../dto/auth.dto'
import { AuthService } from './auth.service'
import { JWTGuard } from '../guards/jwt.guard'
import { OnbroadingJWTGuard } from '../guards/onbroading-jwt.guard'
import { JWT2faGuard } from '../guards/2fa-jwt.guard'
import { AuthGuard } from '@nestjs/passport';
import { ThrottlerGuard } from '@nestjs/throttler'

@Controller('auth')
export class AuthController {
	constructor( private authService: AuthService ) {}

	@Get('/verify-token')
	@UseGuards(JWTGuard)
	verifyToken() { return { message: 'token valid' } }
	
	@Post('/register')
	@HttpCode(201)
	registerUser(@Body() dto:registerDto) {
		return this.authService.registerUsersService(dto)
	}

	@Post('/login')
	loginUser(@Body() dto: loginDto, @Res() response: Response){
		return this.authService.loginUsersService(dto, response)
	}
	
	@Get('/verify-2fa-token')
	@UseGuards(JWT2faGuard)
	verify2faToken() {
		return { message: 'token valid' }
	}
	
	@Post('/verify-2fa-code')
	@UseGuards(JWT2faGuard)
	verify2faCode(@Body() dto: code2faDto, @Req() request: Request, @Res() response: Response) {
		return this.authService.verify2faCodeService(dto, request, response)
	}

	@Get('/verify-onbroading-token')
	@UseGuards(OnbroadingJWTGuard)
	vrifyOnbroadingToken() { return { message: 'token valid' } }

	@Patch('/onbroading')
	@UseGuards(OnbroadingJWTGuard)
	updateGoogleUser(@Body() dto: updateGoogleUserDto, @Req() request: Request, @Res() response: Response) {
		return this.authService.updateGoogleUserService(dto, request, response)
	}

	@Post('/forgot-password')
	@UseGuards(ThrottlerGuard)
	forgetPassword(@Body() dto:forgotPasswordDto) {
		return this.authService.forgetPasswordService(dto)
	}

	@Get('/verify-reset-password-token')
	resetPasswordToken(@Query('token') token: string) {
		return this.authService.resetPasswordTokenService(token)
	}

	@Patch('/reset-password')
	resetPassword(@Query('token') token: string, @Body() dto:resetPasswordDto) {
		return this.authService.resetPasswordService(token, dto)
	}

	@Get('/google')
	@UseGuards(AuthGuard('google'))
	googleAuth() {}

	@Get('/google/callback')
	@UseGuards(AuthGuard('google'))
	googleAuthCallback(@Req() request: Request, @Res() response: Response) {
		return this.authService.googleAuthCallbackService(request, response)
	}

	@Get('/logout')
	logoutUser(@Req() request: Request, @Res() response: Response) {
		return this.authService.logoutUserService(request, response)
	}
}
