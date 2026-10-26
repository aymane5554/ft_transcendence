import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, OnGatewayConnection, WsException, OnGatewayInit, OnGatewayDisconnect } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { AdminService } from './admin.service'
import { UseGuards, UsePipes, ValidationPipe } from '@nestjs/common'
import { CitiesAnalyticsDto, PeriodStockAnalyticsDto } from '../dto/admin.dto'
import { WebsocketGuard } from '../guards/websocket.guard';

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
@WebSocketGateway({ cors: {origin: `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}`, credentials: true} })
export class AdminGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    constructor( private adminService: AdminService, private WsGuard: WebsocketGuard ) {}
    @WebSocketServer() server!: Server

    afterInit(server: Server) {
        server.use(async (socket, next) => {
            try {
                await this.WsGuard.validate(socket)
                next()
            } catch (error) {
                next(new Error('Unauthorized'))
            }
        })
    }

    handleConnection(client: Socket) {
        client.join('admins')
        const timer = setTimeout(() => client.disconnect(true), client.data.exp * 1000 - Date.now())
        client.on('disconnect', () => clearTimeout(timer))
    }

    handleDisconnect(client: Socket) {
        console.log('client', client.id, 'disconnected')
    }

    @UseGuards(WebsocketGuard)
    @SubscribeMessage('analytics')
    async getAnalytics() {
        return await this.adminService.getAnalyticsService()
    }

    @UseGuards(WebsocketGuard) 
    @SubscribeMessage('period-stock-analytics')
    async getPeriodStockAnalytics(@MessageBody() dto: PeriodStockAnalyticsDto) {
        return await this.adminService.getPeriodStockAnalyticsService(dto)
    }

    @UseGuards(WebsocketGuard)
    @SubscribeMessage('cities-analytics')
    async getCitiesAnalytics(@MessageBody() dto: CitiesAnalyticsDto) {
        return await this.adminService.getCitiesAnalyticsService(dto)
    }

    async sendAnalytics() {
        const data = await this.adminService.getAnalyticsService()
        const sockets = await this.server.in('admins').fetchSockets()
        for (const socket of sockets) {
            try {
                await this.WsGuard.validate(socket)
                socket.emit('data', data)
            } catch {
                socket.disconnect(true)
            }
        }
        this.server.to('admins').emit('data', data)
    }
}
