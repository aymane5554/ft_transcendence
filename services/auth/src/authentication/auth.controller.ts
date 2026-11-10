import { Controller, Res, Get, Post, Patch, Body, UseGuards, Query } from '@nestjs/common'
import type { Response } from 'express'
import { loginDto, registerDto, forgotPasswordDto, resetPasswordDto, updateGoogleUserDto, code2faDto } from '../dto/auth.dto'
import { AuthService } from './auth.service'
import { JWTGuard } from '../guards/jwt.guard'
import { OnbroadingJWTGuard } from '../guards/onbroading-jwt.guard'
import { JWT2faGuard } from '../guards/2fa-jwt.guard'
import { AuthGuard } from '@nestjs/passport';
import { ThrottlerGuard } from '@nestjs/throttler'
import { GoogleUserGmailDecorator, OnbroadingUserDecorator, UserDecorator } from '../decoratores/user.decorator';
import type { GooglePayloadInterface, OnboardingPayloadInterface, PayloadInterface } from '../interfaces/interfaces';
import { TokenDecorator } from '../decoratores/token.decorator';
import { GoogleGuard } from '../guards/google.guard'

@Controller('auth')
export class AuthController {
	constructor( private authService: AuthService ) {}

	@Get('/verify-token')
	@UseGuards(JWTGuard)
	verifyToken() { return { message: 'token valid' } }
	
	@Post('/register')
	registerUser(@Body() dto:registerDto) {
		return this.authService.registerUsersService(dto)
	}

	@Post('/login')
	@UseGuards(ThrottlerGuard)
	loginUser(@Body() dto: loginDto, @Res() response: Response){
		return this.authService.loginUsersService(dto, response)
	}

	@Post('/login-admin')
	@UseGuards(ThrottlerGuard)
    loginAdmin(@Body() dto: loginDto, @Res() response: Response) {
        return this.authService.loginAdminService(dto, response)
    }

	@Get('/verify-2fa-token')
	@UseGuards(JWT2faGuard)
	verify2faToken() {
		return { message: 'token valid' }
	}

	@Get('/verify-2fa-code')
    @UseGuards(ThrottlerGuard)
	@UseGuards(JWT2faGuard)
	verify2faCode(@Query() dto: code2faDto, @UserDecorator() request_user: PayloadInterface, @TokenDecorator('token_2fa') token_2fa: string, @Res() response: Response) {
		return this.authService.verify2faCodeService(dto, request_user, token_2fa, response)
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
	resetPassword(@Body() dto:resetPasswordDto) {
		return this.authService.resetPasswordService(dto)
	}

	@Get('/google')
	@UseGuards(AuthGuard('google'))
	googleAuth() {}

	@Get('/google/callback')
	@UseGuards(GoogleGuard)
	googleAuthCallback(@GoogleUserGmailDecorator() google_user: GooglePayloadInterface, @Res() response: Response) {
		return this.authService.googleAuthCallbackService(google_user, response)
	}

	@Get('/verify-onbroading-token')
	@UseGuards(OnbroadingJWTGuard)
	vrifyOnbroadingToken(@OnbroadingUserDecorator() request_user: OnboardingPayloadInterface) {
		console.log(request_user)
		return { message: 'token valid', request_user }
	}

	@Patch('/onbroading')
	@UseGuards(OnbroadingJWTGuard)
	updateGoogleUser(@Body() dto: updateGoogleUserDto, @OnbroadingUserDecorator() request_user: OnboardingPayloadInterface, @TokenDecorator('onbroading_token') onbroading_token: string, @Res() response: Response) {
		return this.authService.updateGoogleUserService(dto, request_user, onbroading_token, response)
	}

	@Get('/logout')
	logoutUser(@TokenDecorator('access_token') access_token: string, @Res() response: Response) {
		return this.authService.logoutUserService(access_token, response)
	}
}
