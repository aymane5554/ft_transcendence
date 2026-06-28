import { Controller, Req, Res, Get } from '@nestjs/common';
import type { Request, Response } from 'express';

@Controller('auth')
export class AuthController {

	@Get('user/:id')
	getUser(@Req() req: Request, @Res() res: Response) {
		const Id = req.params.id
		const userId = Number(Id)
		if (userId !== 1)
			return res.status(404).json({message: 'User not found'})
		return res.status(200).json({message: `User found with id = ${userId}`})
	}
}
