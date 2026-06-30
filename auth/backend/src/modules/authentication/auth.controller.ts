import { Controller, Req, Res, Get } from '@nestjs/common';
import type { Request, Response } from 'express';

@Controller('auth')
export class AuthController {

	@Get('/user')
	getUser(@Req() req: Request, @Res() res: Response) {
		return res.status(200).json({message: `User found with id = 1`})
	}
	

}
