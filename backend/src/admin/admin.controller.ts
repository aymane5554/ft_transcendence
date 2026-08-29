import { Controller, Req, Res, Get, Post, Body, UseGuards, UnauthorizedException, BadGatewayException, Query, Delete, Param } from '@nestjs/common';
import type { Response, Request } from 'express';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { get_users_params_dto } from './admin.dto'

@Controller('admin')
export class AdminController {
    constructor(private admin_service: AdminService) {}

    @Get('/users')
    async getUsers(@Query() dto: get_users_params_dto) {
        return await this.admin_service.get_users_service(dto)
    }
    
    @Delete('/users/:id')
    async deleteUsers(@Param('id') user_id: string) {
        return await this.admin_service.delete_users_service(user_id)
    }

}
