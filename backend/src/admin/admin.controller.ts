import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query, Delete, Param, HttpCode } from '@nestjs/common'
import type { Response, Request } from 'express'
import { AdminService } from './admin.service'
import { getUsersParamsDto, loginDto, code2faDto, getPharmaciesParamsDto, acceptRejectPharmacyDto, CreatePharmacyDto, deleteIdDto, addAdminDto, updateAdminEmailDto, updateAdminPasswordDto, getProductsParamsDto, verifyRejectProductDto, AddProductDto } from '../dto/admin.dto'
import { AdminJWTGuard } from '../guards/admin.jwt.guard'
import { SuperadminJWTGuard } from '../guards/superadmin.jwt.guard'
import { JWT2faGuard } from '../guards/2fa-jwt.guard'

@Controller('admin')
export class AdminController {
    constructor( private adminService: AdminService ) {}

    @Get('/verify-token')
    @UseGuards(AdminJWTGuard)
    verifyToken(@Req() request: Request) {
        return this.adminService.verifyTokenService(request)
    }

    @Post('/login')
    loginAdmin(@Body() dto: loginDto, @Res() response: Response) {
        return this.adminService.loginAdminService(dto, response)
    }

	@Get('/send-2fa-code')
	@UseGuards(JWT2faGuard)
	send2faCode(@Req() request: Request) {
		return this.adminService.send2faCodeService(request)
	}

	@Get('/verify-2fa')
    @UseGuards(JWT2faGuard)
	verify2fa(@Query() dto: code2faDto, @Req() request: Request, @Res() response: Response) {
        return this.adminService.verify2faCodeService(dto, request, response)
	}

    @Get('/users')
    getUsers(@Query() dto: getUsersParamsDto) {
        return this.adminService.getUsersService(dto)
    }

    @Delete('/delete-user')
    deleteUsers(@Query() dto: deleteIdDto) {
        return this.adminService.deleteUserService(dto.id)
    }

    @Get('/pharmacies')
    getPharamacies(@Query() dto: getPharmaciesParamsDto) {
        return this.adminService.getPharamaciesService(dto)
    }

    //needs to be removed when finished
    @Post('/pharmacies')
    @HttpCode(201)
    register(@Body() dto: CreatePharmacyDto) {
        return this.adminService.registerPharmacy(dto);
    }

    @Patch('/accept-reject-pharmacy')
    acceptRejectPharmacy(@Body() dto: acceptRejectPharmacyDto) {
        return this.adminService.acceptRejectPharmacyService(dto)
    }

    @Delete('/delete-pharmacy')
    deletePharmacy(@Query() dto: deleteIdDto) {
        return this.adminService.deletePharmacyService(dto.id)
    }

    @Get('/admins')
    @UseGuards(AdminJWTGuard)
    getAdmins() { return this.adminService.getAdminsService() }

    @Post('/add-admin')
    @UseGuards(SuperadminJWTGuard)
    addAdmin(@Body() dto: addAdminDto) {
        return this.adminService.addAdminService(dto)
    }

    @Delete('/delete-admin')
    @UseGuards(SuperadminJWTGuard)
    deleteAdmin(@Query() dto: deleteIdDto) {
        return this.adminService.deleteAdminService(dto.id)
    }

    @Patch('/update-admin-email')
    @UseGuards(AdminJWTGuard)
    updateAdminEmail(@Body() dto: updateAdminEmailDto, @Req() request: Request) {
        return this.adminService.updateAdminEmailService(dto, request)
    }

    @Patch('/update-admin-password')
    @UseGuards(AdminJWTGuard)
    updateAdminPassword(@Body() dto: updateAdminPasswordDto, @Req() request: Request) {
        return this.adminService.updateAdminPasswordService(dto, request)
    }

    @Get('/logout')
    @UseGuards(AdminJWTGuard)
    logoutAdmin(@Req() request:Request, @Res() response: Response) {
        return this.adminService.logoutAdminService(request, response)
    }

    @Post('products')
    async addProduct(@Body() dto: AddProductDto) {
        return this.adminService.addProductService(dto)
    }

    @Get('/products')
    getProducts(@Query() dto: getProductsParamsDto) {
        return this.adminService.getProductsService(dto)
    }

    @Patch('/verify-reject-product')
    verifyRejectProduct(@Body() dto: verifyRejectProductDto) {
        return this.adminService.verifyRejectProductService(dto)
    }

    @Delete('/delete-product')
    deleteProduct(@Query() dto: deleteIdDto) {
        return this.adminService.deleteProductService(dto.id)
    }
}
