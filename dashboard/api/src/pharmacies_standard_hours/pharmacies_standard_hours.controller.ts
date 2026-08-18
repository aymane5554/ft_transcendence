import { Body, Controller, Get, HttpCode, HttpStatus, Param, Put } from '@nestjs/common';
import { PharmaciesStandardHoursService } from './pharmacies_standard_hours.service';
import { ph_id_dto, workingHoursWeek_dto } from './DTO/psh.dto';

@Controller('pharmacies_standard_hours')
export class PharmaciesStandardHoursController {
    
    constructor(private PharmaciesStandardHoursService: PharmaciesStandardHoursService) {}
    
    @Get('/working_hours/:id')
    async getPharmacyWorkingHours(@Param() params: ph_id_dto)
    {
        return this.PharmaciesStandardHoursService.getPharmacyWorkingHours(params.id);
    }

    @Put("/working_hours/:id")
    @HttpCode(HttpStatus.CREATED)
    async UpsertPharmacyworkinghours(@Param() params: ph_id_dto, @Body() body: workingHoursWeek_dto)
    {
        return this.PharmaciesStandardHoursService.UpsertPharmacyWorkingHours(params.id, body);
    }
}

