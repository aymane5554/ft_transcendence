import { Request, Response, NextFunction } from "express";
import { Injectable, NestMiddleware } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";


@Injectable()
export class token_middleware implements NestMiddleware {

	use(request: Request, response: Response, next: NextFunction) {
		
	}

}