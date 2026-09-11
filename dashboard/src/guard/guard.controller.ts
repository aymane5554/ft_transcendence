import { Controller, Req, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { GuardService } from './guard.service';
import { currentUser } from '../Decorators/jwtPayload.decorator';
import type { jwtPayload } from '../types/jwtPayload.type';


@Controller('guard')
export class GuardController {
    constructor(private guardservice: GuardService) {}

    @Get("/auth")
    @HttpCode(HttpStatus.OK)
    async verfydashboardfront(@currentUser() payload: jwtPayload)
    {
        return this.guardservice.verfydashboardfront(payload);
    }
}
