import { Controller, Req, Res, Get, Post, Patch, Body, UseGuards, Query, Delete, Headers, UnauthorizedException, ForbiddenException } from '@nestjs/common'
import type { Response, Request } from 'express'
import { AdminService } from './admin.service'
import { getUsersParamsDto, loginDto, code2faDto, getPharmaciesParamsDto, acceptRejectPharmacyDto,
        CreatePharmacyDto, deleteIdDto, addAdminDto, updateAdminEmailDto, updateAdminPasswordDto,
        getProductsParamsDto, verifyRejectProductDto, AddProductDto } from '../dto/admin.dto'
import { AdminJWTGuard } from '../guards/admin.jwt.guard'
import { SuperadminJWTGuard } from '../guards/superadmin.jwt.guard'
import { JWT2faGuard } from '../guards/2fa-jwt.guard'
import { AdminGateway } from './admin.gateway'
import { UserJWTGuard } from '../guards/user.jwt.guard'

@Controller('admin')
export class AdminController {
    constructor( private adminService: AdminService, private adminGateway: AdminGateway ) {}

    @Get('/verify-token')
    @UseGuards(AdminJWTGuard)
    verifyToken(@Req() request: Request) {
        return this.adminService.verifyTokenService(request)
    }

    @Post('/login')
    loginAdmin(@Body() dto: loginDto, @Res() response: Response) {
        return this.adminService.loginAdminService(dto, response)
    }

	@Get('/verify-2fa-token')
    @UseGuards(JWT2faGuard)
	verify2faToken() { return { message: 'token valid' } }

	@Get('/verify-2fa-code')
    @UseGuards(JWT2faGuard)
	verify2faCode(@Query() dto: code2faDto, @Req() request: Request, @Res() response: Response) {
        return this.adminService.verify2faCodeService(dto, request, response)
	}

    @Get('/users')
    @UseGuards(AdminJWTGuard)
    getUsers(@Query() dto: getUsersParamsDto) {
        return this.adminService.getUsersService(dto)
    }

    @Delete('/delete-user')
    @UseGuards(AdminJWTGuard)
    deleteUsers(@Query() dto: deleteIdDto, @Req() request: Request) {
        return this.adminService.deleteUserService(dto.id, request)
    }

    @Get('/pharmacies')
    @UseGuards(AdminJWTGuard)
    getPharamacies(@Query() dto: getPharmaciesParamsDto) {
        return this.adminService.getPharamaciesService(dto)
    }

    //needs to be removed when finished
    @Post('/pharmacies')
    register(@Body() dto: CreatePharmacyDto) {
        return this.adminService.registerPharmacy(dto);
    }

    @Patch('/accept-reject-pharmacy')
    @UseGuards(AdminJWTGuard)
    acceptRejectPharmacy(@Body() dto: acceptRejectPharmacyDto) {
        return this.adminService.acceptRejectPharmacyService(dto)
    }

    @Delete('/delete-pharmacy')
    @UseGuards(AdminJWTGuard)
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
    deleteAdmin(@Query() dto: deleteIdDto, @Req() request: Request) {
        return this.adminService.deleteAdminService(dto.id, request)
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

    //needs to be removed when finished
    @Post('products')
    async addProduct(@Body() dto: AddProductDto) {
        return this.adminService.addProductService(dto)
    }

    @Get('/products')
    @UseGuards(AdminJWTGuard)
    getProducts(@Query() dto: getProductsParamsDto) {
        return this.adminService.getProductsService(dto)
    }

    @Patch('/verify-reject-product')
    @UseGuards(AdminJWTGuard)
    verifyRejectProduct(@Body() dto: verifyRejectProductDto) {
        return this.adminService.verifyRejectProductService(dto)
    }

    @Delete('/delete-product')
    @UseGuards(AdminJWTGuard)
    deleteProduct(@Query() dto: deleteIdDto) {
        return this.adminService.deleteProductService(dto.id)
    }

    @Post('/analytics')
    getAnalytics(@Headers('send-analytics-key') key: string) {
        if (key !== `${process.env.SEND_ANALYTICS_KEY}`)
            throw new ForbiddenException('this action is frobidden')
        return this.adminGateway.sendAnalytics()
    }

    @Get('deletereq')
    @UseGuards(UserJWTGuard)
    deleteuser(@Req() req: Request)
    {
        return this.adminService.deleteuser(req);
    }

    @Get('request_data')
    @UseGuards(UserJWTGuard)
    req_data(@Req() req: Request)
    {
        return this.adminService.requestData(req);
    }
}
