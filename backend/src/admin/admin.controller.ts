import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query, Delete, Param, HttpCode } from '@nestjs/common'
import type { Response, Request } from 'express'
import { AdminService } from './admin.service'
import { getUsersParamsDto, loginDto, code2faDto, getPharmaciesParamsDto, acceptRejectPharmacyDto, CreatePharmacyDto, deletePharmacyDto, deleteUserDto } from '../dto/admin.dto'
import { JWTGuard } from '../guards/jwt.guard'
import { JWT2faGuard } from '../guards/2fa-jwt.guard'

@Controller('admin')
export class AdminController {
    constructor( private adminService: AdminService ) {}

    @Get('/verify-token')
    @UseGuards(JWTGuard)
    async verifyToken() { return { message: 'token is valid' } }

    @Post('/login')
    async loginAdmin(@Body() dto: loginDto, @Res() response: Response) {
        return await this.adminService.loginAdminService(dto, response)
    }

	@Get('/send-2fa-code')
	@UseGuards(JWT2faGuard)
	async send2faCode(@Req() request: Request) {
		return await this.adminService.send2faCodeService(request)
	}

	@Get('/verify-2fa')
    @UseGuards(JWT2faGuard)
	async verify2fa(@Query() dto: code2faDto, @Req() request: Request, @Res() response: Response) {
        return await this.adminService.verify2faCodeService(dto, request, response)
	}

    @Get('/users')
    async getUsers(@Query() dto: getUsersParamsDto) {
        return await this.adminService.getUsersService(dto)
    }

    @Delete('/delete-user')
    async deleteUsers(@Query() dto: deleteUserDto) {
        return await this.adminService.deleteUserService(dto.id)
    }

    @Get('/pharmacies')
    async getPharamacies(@Query() dto: getPharmaciesParamsDto) {
        return await this.adminService.getPharamaciesService(dto)
    }

    //needs to be removed when finished
    @Post('/pharmacies')
    @HttpCode(201)
    async register(@Body() dto: CreatePharmacyDto) {
        return this.adminService.registerPharmacy(dto);
    }

    @Patch('/accept-reject-pharmacy')
    async acceptRejectPharmacy(@Body() dto: acceptRejectPharmacyDto) {
        return await this.adminService.acceptRejectPharmacyService(dto)
    }

    @Delete('/delete-pharmacy')
    async deletePharmacy(@Query() dto: deletePharmacyDto) {
        return await this.adminService.deletePharmacyService(dto.id)
    }

    @Patch('/add-admin')
    async addAdmin(@Query() user_id: string) {
        return await this.adminService.addAdminService(user_id)
    }

    @Get('/logout')
    async logoutAdmin(@Req() request:Request, @Res() response: Response) {
        return this.adminService.logoutAdminService(request, response)
    }
}
