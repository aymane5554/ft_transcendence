import { Controller, Param, Get } from '@nestjs/common';
import { OpenPharmaciesService } from './open-pharmacies.service';

@Controller('open-pharmacies')
export class OpenPharmaciesController {

    constructor(private readonly OpenPharmaciesService: OpenPharmaciesService){}

    @Get("/city/:city")
    async getopenpharmaciesbycity(@Param('city') city: string)
    {
        return this.OpenPharmaciesService.getpharmaciesbycity(city);
    }
    @Get("/region/:region")
    async getopenpharmaciesbyregion(@Param('region') region: string)
    {
        return this.OpenPharmaciesService.getpharmaciesbyregion(region);
    }
}
