import { Controller, Get, Patch, Body, Post, HttpCode, HttpStatus, Delete, Param } from '@nestjs/common';
import { PharmaciesGuardService } from './pharmacies_guard.service';
import { currentUser } from 'src/Decorators/jwtPayload.decorator';
import { insert_guardtdo } from './DTO/guard.dto';

@Controller('pharmacies-guard')
export class PharmaciesGuardController
{
    constructor(private pharmacies_guardservice: PharmaciesGuardService) {}


    @Get()
    async get_guards(@currentUser("ph_id") id: string)
    {
        return this.pharmacies_guardservice.get_guards(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async add_guards(@currentUser('ph_id') id : string, @Body() body: insert_guardtdo)
    {
        return this.pharmacies_guardservice.add_guards(id, body);
    }

    @Delete("/:id")
    @HttpCode(HttpStatus.OK)
    async delete_Guard(@currentUser("ph_id") id:string, @Param("id") guard_id: string)
    {
        return this.pharmacies_guardservice.delete_guard(id, guard_id);
    }
}
