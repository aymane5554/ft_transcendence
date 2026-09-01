import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query, Delete, Param } from '@nestjs/common'
import type { Response, Request } from 'express'
import { AdminService } from './admin.service'
import { get_users_params_dto } from './admin.dto'

@Controller('admin')
export class AdminController {
    constructor(private adminService: AdminService) {}

    @Get('/users')
    async getUsers(@Query() dto: get_users_params_dto) { return await this.adminService.getUsersService(dto) }

    @Delete('/delete-user/:id')
    async deleteUsers(@Param('id') user_id: string) { return await this.adminService.deleteUserService(user_id) }

    @Patch('/add-admin/:id')
    async addAdmin(@Param('id') user_id: string) { return await this.adminService.addAdminService(user_id) }

}
