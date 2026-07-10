import { Injectable } from '@nestjs/common';
import { login_dto, register_dto } from './auth.dto'

@Injectable()
export class AuthService {

    register_users(user: register_dto) : void {
        console.log(user)
        try {
            
        } catch {

        }
    }

    login_user(user: login_dto) : void {
        console.log(user)
        try {
            
        } catch {

        }
    }
}
