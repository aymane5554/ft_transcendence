import { Injectable } from "@nestjs/common"
import type { jwtPayload } from '../types/jwtPayload.type';

@Injectable()
export class GuardService {

    async verfydashboardfront(payload: jwtPayload)
    {
       return {
            success:true,
            data: {
                user_id: payload.user_id,
                ph_id: payload.ph_id
            }
       }
    }
}
