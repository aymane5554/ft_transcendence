import { Body, Controller, Get, Param, Post } from '@nestjs/common';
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

    @Post("/working_hours/:id")
    async setPharmacyworkinghours(@Param() params: ph_id_dto, @Body() body: workingHoursWeek_dto)
    {
        return
    }
}

