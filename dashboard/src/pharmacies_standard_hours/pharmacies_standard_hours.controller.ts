import { Body, Controller, Get, HttpCode, HttpStatus, Param, Put } from '@nestjs/common';
import { PharmaciesStandardHoursService } from './pharmacies_standard_hours.service';
import { workingHoursWeek_dto } from './DTO/psh.dto';
import { currentUser } from 'src/Decorators/jwtPayload.decorator';

@Controller('pharmacies_standard_hours')
export class PharmaciesStandardHoursController {
    
    constructor(private PharmaciesStandardHoursService: PharmaciesStandardHoursService) {}
    
    @Get('/working_hours')
    async getPharmacyWorkingHours(@currentUser('ph_id') id: string)
    {
        return this.PharmaciesStandardHoursService.getPharmacyWorkingHours(id);
    }

    @Put("/working_hours")
    @HttpCode(HttpStatus.CREATED)
    async UpsertPharmacyworkinghours(@currentUser('ph_id') id: string, @Body() body: workingHoursWeek_dto)
    {
        return this.PharmaciesStandardHoursService.UpsertPharmacyWorkingHours(id, body);
    }
}

