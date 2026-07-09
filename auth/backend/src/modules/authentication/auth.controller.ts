import { Controller, Req, Res, Get, Post, HttpCode, Body } from '@nestjs/common';
import type { Request, Response } from 'express';
import { login_dto, register_dto } from './auth.dto'
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
	
	constructor(private readonly auth_service: AuthService) {}

	@Post('/register')
	@HttpCode(201)
	register_user(@Body() dto:register_dto) : void {
		
		console.log(dto)
		return this.auth_service.register_users(dto)
		
	}

	@Post('/login')
	@HttpCode(200)
	login_user(@Body() dto:login_dto) : void {

		console.log(dto)
		return this.auth_service.login_user(dto)
	
	}


	@Get('/login')
	@HttpCode(200)
	check_login_page(@Req() request:Request, @Res() response:Response) : void {

	

	}

}
