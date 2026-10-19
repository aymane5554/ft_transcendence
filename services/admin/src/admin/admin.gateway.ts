import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket, OnGatewayConnection, OnGatewayDisconnect, WsException } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { AdminService } from './admin.service'
import { UseGuards, UsePipes, ValidationPipe } from '@nestjs/common'
import { CitiesAnalyticsDto, PeriodStockAnalyticsDto } from '../dto/admin.dto'
import { JwtService } from '@nestjs/jwt';
import { WebsocketGuard } from '../guards/websocket.guard';

@WebSocketGateway({
    cors: {origin: `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}`, credentials: true}
})
export class AdminGateway implements OnGatewayConnection {
    constructor( private adminService: AdminService, private jwt: JwtService ) {}
    @WebSocketServer() server!: Server

    @UseGuards(WebsocketGuard)
    handleConnection(client: Socket) {
        client.join('admins')
    }

    @UsePipes(new ValidationPipe({
                stopAtFirstError: true,
                whitelist: true,
                transform: true,
                exceptionFactory: (errors) => {
                    const constraints = errors[0]?.constraints || {}
                    const message = Object.values(constraints)[0] || 'validation failed'
                    return new WsException(message)
                }
            }))
    @SubscribeMessage('analytics')
    async getAnalytics() {
        return await this.adminService.getAnalyticsService()
    }

    @SubscribeMessage('period-stock-analytics')
    async getPeriodStockAnalytics(@MessageBody() dto: PeriodStockAnalyticsDto) {
        return this.adminService.getPeriodStockAnalyticsService(dto)
    }

    @SubscribeMessage('cities-analytics')
    async getCitiesAnalytics(@MessageBody() dto: CitiesAnalyticsDto) {
        return this.adminService.getCitiesAnalyticsService(dto)
    }

    async sendAnalytics() {
        const data = await this.adminService.getAnalyticsService()
        this.server.to('admins').emit('data', data)
    }
}
