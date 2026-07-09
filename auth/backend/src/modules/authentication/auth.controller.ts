import { Controller, Req, Res, Get, Post } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Login_Interface, Register_Interface } from './auth.interfaces'
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
	
	constructor(private readonly auth_service: AuthService) {}

	@Post('/register')
	register_user(@Req() request: Request, @Res() response: Response) : void {
		console.log(request.body)
		const { first_name, last_name, email, phone_number, password, role } = request.body
		const user_info : Register_Interface = {
			first_name,
			last_name,
			email,
			phone_number,
			password,
			role
		}
		return this.auth_service.register_users(user_info)
	}

	@Post('/login')
	login_user(@Req() request: Request, @Res() response: Response) : void {
		console.log(request.body)
		const { email, password } = request.body
		const user_info : Login_Interface = {
			email,
			password
		}
		return this.auth_service.login_user(user_info)
	}
}
