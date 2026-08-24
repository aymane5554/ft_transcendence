import { Controller, Req, Res, Get, Post, Body, UseGuards, UnauthorizedException, BadGatewayException } from '@nestjs/common';
import type { Response, Request } from 'express';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
    constructor(private admin_service: AdminService) {}

    @Get()
    @UseGuards(AdminGuard)
    async admin_page(@Req() request: Request, @Res() response: Response) {
        const user: any = request['user']
        if (!user)
            throw new BadGatewayException('bad request')
        if (user.role === 'admin')
            throw new UnauthorizedException('not authorized for this page')
        return response.status(200).send()
    }

    @Post('users')
    async get_users(@Req() request: Request, @Res() response: Response) {
        await this.admin_service.get_users_service(request, response)
    }

}
