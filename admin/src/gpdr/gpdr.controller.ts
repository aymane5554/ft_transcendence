import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { UserJWTGuard } from '../guards/user.jwt.guard';
import { GpdrService } from './gpdr.service';
import type { Request } from 'express';

@Controller('gpdr')
export class GpdrController {

    constructor(private readonly gdpr: GpdrService) {}

    @Get('deletereq')
    @UseGuards(UserJWTGuard)
    deleteuser(@Req() req: Request)
    {
        return this.gdpr.deleteuser(req);
    }

    @Get('request_data')
    req_data(@Req() req: Request)
    {
        return this.gdpr.requestData(req);
    }
}
