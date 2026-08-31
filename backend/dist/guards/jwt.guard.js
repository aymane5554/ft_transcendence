"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JWTGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const fs_1 = require("fs");
const prisma_service_1 = require("../prisma/prisma.service");
const path = __importStar(require("path"));
let JWTGuard = class JWTGuard {
    jwt;
    prisma;
    constructor(jwt, prisma) {
        this.jwt = jwt;
        this.prisma = prisma;
    }
    async canActivate(context) {
        try {
            const request = context.switchToHttp().getRequest();
            const access_token = request.cookies.access_token;
            if (!access_token)
                throw new common_1.UnauthorizedException('invalid or expired session');
            const blacklisted_token = await this.prisma.blacklisted_tokens.findUnique({ where: { token: access_token } });
            if (blacklisted_token)
                throw new common_1.UnauthorizedException('invalid or expired session');
            const public_key = (0, fs_1.readFileSync)(path.join(process.cwd(), '../keys/public-key.pem'), 'utf-8');
            const payload = await this.jwt.verifyAsync(access_token, { publicKey: public_key, algorithms: ['RS256'] });
            const user = await this.prisma.users.findUnique({ where: { user_id: payload.user_id } });
            if (!user) {
                await this.prisma.blacklisted_tokens.create({
                    data: {
                        token: access_token,
                        expires_at: new Date(payload.exp * 1000)
                    }
                });
                throw new common_1.UnauthorizedException('invalid or expired session');
            }
            if (user.role != 'admin')
                throw new common_1.ForbiddenException('you are unauthorized for this page');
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
exports.JWTGuard = JWTGuard;
exports.JWTGuard = JWTGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService, prisma_service_1.PrismaService])
], JWTGuard);
//# sourceMappingURL=jwt.guard.js.map