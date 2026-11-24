import { Controller, Req, Get, Post, Patch, Body, UseGuards, Query, Delete, Headers, ForbiddenException } from '@nestjs/common'
import type { Request } from 'express'
import { AdminUsersService } from './admin.users.service'
import { AdminPharmaciesService } from './admin.pharmacies.service'
import { AdminProductsService } from './admin.products.service'
import { AdminAdminsService } from './admin.admins.service'
import { AdminAnalyticsService } from '../gateway/admin.analytics.service'
import { getUsersParamsDto, deleteIdDto, UpdateUserRoleDto } from '../dto/users.dto'
import { getPharmaciesParamsDto, acceptRejectPharmacyDto } from '../dto/pharmacies.dto'
import { getProductsParamsDto, verifyRejectProductDto, AddProductDto} from '../dto/products.dto'
import { addAdminDto, UpdateAdminEmailDto, updateAdminPasswordDto, getAdminsDto } from '../dto/admin.dto'
import { AdminJWTGuard } from '../guards/admin.jwt.guard'
import { SuperadminJWTGuard } from '../guards/superadmin.jwt.guard'
import { AdminGateway } from '../gateway/admin.gateway'
import { UserJWTGuard } from '../guards/user.jwt.guard'
import { UserDecorator } from '../decoratores/user.decorator';
import type { RequestUserInterface } from '../interfaces/interfaces';
import { TokenDecorator } from '../decoratores/token.decorator';
import { ExportAnalyticsDto } from '../dto/analytics.dto'

@Controller('admin')
export class AdminController {
    constructor(
        private usersService: AdminUsersService,
        private pharmaciesService: AdminPharmaciesService,
        private productsService: AdminProductsService,
        private adminsService: AdminAdminsService,
        private analyticsService: AdminAnalyticsService,
        private adminGateway: AdminGateway,
    ) {}

    @Get('/verify-token')
    @UseGuards(AdminJWTGuard)
    verifyToken() {
        return { message: 'token is valid', }
    }

    @Get('/admin-infos')
    @UseGuards(AdminJWTGuard)
    adminInfos(@UserDecorator() requestUser: RequestUserInterface) {
        return this.adminsService.adminInfoService(requestUser)
    }

    @Get('/users')
    @UseGuards(AdminJWTGuard)
    getUsers(@Query() dto: getUsersParamsDto) {
        return this.usersService.getUsersService(dto)
    }

    @Delete('/delete-user')
    @UseGuards(AdminJWTGuard)
    deleteUsers(@Query() dto: deleteIdDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.usersService.deleteUserService(dto.id, requestUser)
    }

    @Patch('/cancel-delete-user')
    @UseGuards(AdminJWTGuard)
    cancelDeleteUsers(@Query() dto: deleteIdDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.usersService.cancelDeleteUserService(dto.id, requestUser)
    }

    @Patch('update-user-role')
    @UseGuards(AdminJWTGuard)
    updateUserRole(@Body() dto:UpdateUserRoleDto, @TokenDecorator() access_token: string) {
        return this.usersService.updateUserRole(dto, access_token)
    }

    @Get('/pharmacies')
    @UseGuards(AdminJWTGuard)
    getPharamacies(@Query() dto: getPharmaciesParamsDto) {
        return this.pharmaciesService.getPharamaciesService(dto)
    }

    @Patch('/accept-reject-pharmacy')
    @UseGuards(AdminJWTGuard)
    acceptRejectPharmacy(@Body() dto: acceptRejectPharmacyDto, @TokenDecorator() access_token: string) {
        return this.pharmaciesService.acceptRejectPharmacyService(dto, access_token)
    }

    @Delete('/delete-pharmacy')
    @UseGuards(AdminJWTGuard)
    deletePharmacy(@Query() dto: deleteIdDto, @TokenDecorator() access_token: string) {
        return this.pharmaciesService.deletePharmacyService(dto.id, access_token)
    }

    @Get('/products')
    @UseGuards(AdminJWTGuard)
    getProducts(@Query() dto: getProductsParamsDto) {
        return this.productsService.getProductsService(dto)
    }

    @Post('/add-product')
    @UseGuards(AdminJWTGuard)
    addProducts(@Body() dto: AddProductDto) {
        return this.productsService.addProductsService(dto)
    }

    @Patch('/verify-reject-product')
    @UseGuards(AdminJWTGuard)
    verifyRejectProduct(@Body() dto: verifyRejectProductDto) {
        return this.productsService.verifyRejectProductService(dto)
    }

    @Delete('/delete-product')
    @UseGuards(AdminJWTGuard)
    deleteProduct(@Query() dto: deleteIdDto) {
        return this.productsService.deleteProductService(dto.id)
    }

    @Get('/admins')
    @UseGuards(AdminJWTGuard)
    getAdmins(@Query() dto: getAdminsDto) { return this.adminsService.getAdminsService(dto) }

    @Post('/add-admin')
    @UseGuards(SuperadminJWTGuard)
    addAdmin(@Body() dto: addAdminDto) {
        return this.adminsService.addAdminService(dto)
    }

    @Delete('/delete-admin')
    @UseGuards(SuperadminJWTGuard)
    deleteAdmin(@Query() dto: deleteIdDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminsService.deleteAdminService(dto.id, requestUser)
    }

    @Patch('/cancel-delete-admin')
    @UseGuards(SuperadminJWTGuard)
    cancelDeleteAdmin(@Query() dto: deleteIdDto) {
        return this.adminsService.cancelDeleteAdminService(dto.id)
    }

    @Patch('/update-admin-email')
    @UseGuards(AdminJWTGuard)
    updateAdminEmail(@Body() dto: UpdateAdminEmailDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminsService.updateAdminEmailService(dto, requestUser)
    }

    @Patch('/update-admin-password')
    @UseGuards(AdminJWTGuard)
    updateAdminPassword(@Body() dto: updateAdminPasswordDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminsService.updateAdminPasswordService(dto, requestUser)
    }

    @Post('/analytics')
    getAnalytics(@Headers('send-analytics-key') key: string) {
        const expectedKey = process.env.SEND_ANALYTICS_KEY
        if (!key || !expectedKey || key !== expectedKey)
            throw new ForbiddenException('This action is frobidden')
        return this.adminGateway.sendAnalytics()
    }

    @Post('deletereq')
    @UseGuards(UserJWTGuard)
    deleteuser(@Req() req: Request)
    {
        return this.usersService.deleteuser(req);
    }

    @Post('request_data')
    @UseGuards(UserJWTGuard)
    req_data(@Req() req: Request)
    {
        return this.usersService.requestData(req);
    }

    @Get('/analytics/export')
    @UseGuards(AdminJWTGuard)
    export_analytics(@Query() dto: ExportAnalyticsDto)
    {
        return this.analyticsService.exportanaliticstocsv(dto);
    }
}
