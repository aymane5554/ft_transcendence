import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";

@Injectable()
export class tokenThrottlerguard extends ThrottlerGuard
{
    protected getTracker(req: Record<string, any>): Promise<string> {
        
        const token = req.headers['api_token'];

        if (!token)
            return req.ip;

        return token;
    }
}