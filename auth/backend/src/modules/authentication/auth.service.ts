import { Injectable } from '@nestjs/common';
import { user_interface } from './auth.interfaces'

@Injectable()
export class AuthService {

    register_users(user: user_interface) : boolean {
        try {

            

            return true
        } catch {
            return false
        }
    }

}
