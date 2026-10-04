import { Controller, Param, Get, Query } from '@nestjs/common';
import { OpenPharmaciesService } from './open-pharmacies.service';
import { open_pharmacies_query_dto } from './DTO/open-pharmacies.dto';

@Controller('open-pharmacies')
export class OpenPharmaciesController {

    constructor(private readonly OpenPharmaciesService: OpenPharmaciesService){}

    @Get()
    async getopenpharmacies(@Query() query: open_pharmacies_query_dto)
    {
        return this.OpenPharmaciesService.getpharmacies(query);
    }

    @Get("/city/:city")
    async getopenpharmaciesbycity(@Param('city') city: string, @Query() query: open_pharmacies_query_dto)
    {
        return this.OpenPharmaciesService.getpharmaciesbycity(city, query);
    }
    @Get("/region/:region")
    async getopenpharmaciesbyregion(@Param('region') region: string, @Query() query: open_pharmacies_query_dto)
    {
        return this.OpenPharmaciesService.getpharmaciesbyregion(region, query);
    }
}
