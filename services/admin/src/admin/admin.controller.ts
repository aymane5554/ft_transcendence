import { Controller, Req, Get, Post, Patch, Body, UseGuards, Query, Delete, Headers, ForbiddenException, HttpCode, HttpStatus, Param } from '@nestjs/common'
import type { Request } from 'express'
import { AdminService } from './admin.service'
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
import { public_api_clients_dto } from '../dto/public_api_client.dto'
import { TokenDecorator } from '../decoratores/token.decorator';

@Controller('admin')
export class AdminController {
    constructor( private adminService: AdminService, private adminGateway: AdminGateway ) {}

    @Get('/verify-token')
    @UseGuards(AdminJWTGuard)
    verifyToken() {
        return { message: 'token is valid', }
    }

    @Get('/admin-infos')
    @UseGuards(AdminJWTGuard)
    adminInfos(@UserDecorator() requestUser: RequestUserInterface) {
        return this.adminService.adminInfoService(requestUser)
    }

    @Get('/users')
    @UseGuards(AdminJWTGuard)
    getUsers(@Query() dto: getUsersParamsDto) {
        return this.adminService.getUsersService(dto)
    }

    @Delete('/delete-user')
    @UseGuards(AdminJWTGuard)
    deleteUsers(@Query() dto: deleteIdDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminService.deleteUserService(dto.id, requestUser)
    }

    @Patch('/cancel-delete-user')
    @UseGuards(AdminJWTGuard)
    cancelDeleteUsers(@Query() dto: deleteIdDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminService.cancelDeleteUserService(dto.id, requestUser)
    }

    @Patch('update-user-role')
    @UseGuards(AdminJWTGuard)
    updateUserRole(@Body() dto:UpdateUserRoleDto, @TokenDecorator() access_token: string) {
        return this.adminService.updateUserRole(dto, access_token)
    }

    @Get('/pharmacies')
    @UseGuards(AdminJWTGuard)
    getPharamacies(@Query() dto: getPharmaciesParamsDto) {
        return this.adminService.getPharamaciesService(dto)
    }

    @Patch('/accept-reject-pharmacy')
    @UseGuards(AdminJWTGuard)
    acceptRejectPharmacy(@Body() dto: acceptRejectPharmacyDto) {
        return this.adminService.acceptRejectPharmacyService(dto)
    }

    @Delete('/delete-pharmacy')
    @UseGuards(AdminJWTGuard)
    deletePharmacy(@Query() dto: deleteIdDto, @TokenDecorator() access_token: string) {
        return this.adminService.deletePharmacyService(dto.id, access_token)
    }

    @Get('/products')
    @UseGuards(AdminJWTGuard)
    getProducts(@Query() dto: getProductsParamsDto) {
        return this.adminService.getProductsService(dto)
    }

    @Post('/add-product')
    @UseGuards(AdminJWTGuard)
    addProducts(@Body() dto: AddProductDto) {
        return this.adminService.addProductsService(dto)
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

    @Get('/admins')
    @UseGuards(AdminJWTGuard)
    getAdmins(@Query() dto: getAdminsDto) { return this.adminService.getAdminsService(dto) }

    @Post('/add-admin')
    @UseGuards(SuperadminJWTGuard)
    addAdmin(@Body() dto: addAdminDto) {
        return this.adminService.addAdminService(dto)
    }

    @Delete('/delete-admin')
    @UseGuards(SuperadminJWTGuard)
    deleteAdmin(@Query() dto: deleteIdDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminService.deleteAdminService(dto.id, requestUser)
    }

    @Patch('/cancel-delete-admin')
    @UseGuards(SuperadminJWTGuard)
    cancelDeleteAdmin(@Query() dto: deleteIdDto) {
        return this.adminService.cancelDeleteAdminService(dto.id)
    }

    @Patch('/update-admin-email')
    @UseGuards(AdminJWTGuard)
    updateAdminEmail(@Body() dto: UpdateAdminEmailDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminService.updateAdminEmailService(dto, requestUser)
    }

    @Patch('/update-admin-password')
    @UseGuards(AdminJWTGuard)
    updateAdminPassword(@Body() dto: updateAdminPasswordDto, @UserDecorator() requestUser: RequestUserInterface) {
        return this.adminService.updateAdminPasswordService(dto, requestUser)
    }

    @Post('/analytics')
    getAnalytics(@Headers('send-analytics-key') key: string) {
        const expectedKey = process.env.SEND_ANALYTICS_KEY
        if (!key || !expectedKey || key !== expectedKey)
            throw new ForbiddenException('This action is frobidden')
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

    @Get('/analytics/export')
    @UseGuards(AdminJWTGuard)
    export_analytics()
    {
        return this.adminService.exportanaliticstocsv();
    }


    @Get('public_api_clients')
    @UseGuards(AdminJWTGuard)
    @HttpCode(HttpStatus.OK)
    get_Public_api_clients()
    {
        return this.adminService.get_public_api_clients();
    }

    @Post('public_api_clients')
    @UseGuards(AdminJWTGuard)
    @HttpCode(HttpStatus.CREATED)
    add_Public_api_clients(@Body() body: public_api_clients_dto)
    {
        return this.adminService.add_public_api_clients(body);
    }

    @Delete('public_api_clients/:id')
    @UseGuards(AdminJWTGuard)
    @HttpCode(HttpStatus.OK)
    delete_Public_api_clients(@Param('id') id: string)
    {
        return this.adminService.delete_public_api_clients(id);
    }

    @Patch('public_api_clients/:id')
    @UseGuards(AdminJWTGuard)
    @HttpCode(HttpStatus.OK)
    reset_Public_api_clients(@Param('id') id: string)
    {
        return this.adminService.resete_public_api_clients_token(id);
    }
}
