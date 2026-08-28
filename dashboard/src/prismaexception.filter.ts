import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from "@nestjs/common";
import { Response } from "express";
import { Prisma } from "@prisma/client";


@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionfilter implements ExceptionFilter 
{
    catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const Response = ctx.getResponse<Response>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal Server Error';

        switch (exception.code)
        {
            case 'P2002': {
                status = HttpStatus.CONFLICT;
                const target = (exception.meta?.target as string[])?.join(', ');
                message = `A record with this ${target || 'value'} already exists.`;
                break;
            }
                
            case 'P2025': {
                status = HttpStatus.NOT_FOUND;
                message = 'Record not found.';
                break;
            }
                
            case 'P2003': {
                status = HttpStatus.BAD_REQUEST;
                message = 'Invalid relation: referenced record does not exist.';
                break;
            }
                
            case 'P2000': {
                status = HttpStatus.BAD_REQUEST;
                message = 'One of the provided values is too long.';
                break;
            }
            default:
                break;
        }

        console.error(
            `[PrismaExceptionFilter] ${exception.message}`
            );

        Response.status(status).json({
            statusCode: status,
            message,
            error: exception.code,
            timestamp: new Date().toISOString(),
        });
    }
}