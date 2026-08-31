"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
require("dotenv/config");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use((0, cookie_parser_1.default)());
    app.useGlobalPipes(new common_1.ValidationPipe({
        stopAtFirstError: true,
        exceptionFactory: (errors) => {
            const first_error = errors[0];
            const constraints = first_error.constraints || {};
            const first_message = Object.values(constraints)[0] || 'validation failed';
            return new common_1.BadRequestException(first_message);
        }
    }));
    app.enableCors({
        origin: 'http://localhost:3000',
        credentials: true
    });
    await app.listen(4000);
}
bootstrap();
//# sourceMappingURL=main.js.map