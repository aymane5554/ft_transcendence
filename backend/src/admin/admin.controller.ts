import { Controller, Req, Res, Get, Post, Body, UseGuards, UnauthorizedException } from '@nestjs/common';
import type { Response, Request } from 'express';
import { AdminGuard } from './admin.guard';

@Controller('admin')
export class AdminController {

    @Get()
    @UseGuards(AdminGuard)
    async admin_page(@Req() request: Request, @Res() response: Response) {
        const user = request['user'];
        if (user.role === 'admin')
            throw new UnauthorizedException('not authorized for this page')
        return response.status(200).send()
    }

}
