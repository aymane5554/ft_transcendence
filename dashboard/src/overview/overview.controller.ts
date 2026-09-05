import { Controller, Get } from '@nestjs/common';
import { currentUser } from 'src/Decorators/jwtPayload.decorator';
import { PrismaService } from 'src/prisma/prisma.service';
import { OverviewService } from './overview.service';

@Controller('overview')
export class OverviewController {
    constructor(private prisma: PrismaService, private overviewService: OverviewService) {}

    @Get()
    async dashboardoverview(@currentUser("ph_id") id: string, @currentUser("user_id") user_id: string)
    {
        return this.overviewService.dashboardoverview(id, user_id);
    }

}
