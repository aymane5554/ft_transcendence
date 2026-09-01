import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { jwtPayload } from "src/types/jwtPayload.type";


export const currentUser = createParamDecorator(
    (data: keyof jwtPayload, metaData: ExecutionContext) =>
    {
        const user: jwtPayload = metaData.switchToHttp().getRequest().user;

        return data ? user?.[data] : user;
    }
)