"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnbroadingJWTGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const fs_1 = require("fs");
const prisma_service_1 = require("../prisma/prisma.service");
let OnbroadingJWTGuard = class OnbroadingJWTGuard {
    jwt;
    prisma;
    constructor(jwt, prisma) {
        this.jwt = jwt;
        this.prisma = prisma;
    }
    async canActivate(context) {
        try {
            const request = context.switchToHttp().getRequest();
            const onbroading_token = request.cookies.onbroading_token;
            if (!onbroading_token)
                throw new common_1.UnauthorizedException('invalid or expired session');
            const blacklisted_token = await this.prisma.blacklisted_tokens.findUnique({ where: { token: onbroading_token } });
            if (blacklisted_token)
                throw new common_1.UnauthorizedException('invalid or expired session');
            const public_key = (0, fs_1.readFileSync)(__dirname + '/../../../keys/public.key', 'utf-8');
            await this.jwt.verifyAsync(onbroading_token, { publicKey: public_key, algorithms: ['RS256'] });
            return true;
        }
        catch (error) {
            console.log('[JWT GUARD ERROR]: ', error);
            if (error instanceof Error) {
                if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError')
                    throw new common_1.UnauthorizedException('invalid or expired session');
            }
            if (error instanceof common_1.HttpException)
                throw error;
            throw new common_1.InternalServerErrorException('something went wrong, try again later');
        }
    }
};
exports.OnbroadingJWTGuard = OnbroadingJWTGuard;
exports.OnbroadingJWTGuard = OnbroadingJWTGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService, prisma_service_1.PrismaService])
], OnbroadingJWTGuard);
//# sourceMappingURL=onbroading-jwt.guard.js.map