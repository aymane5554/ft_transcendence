import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, OnGatewayConnection, WsException, OnGatewayInit } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { AdminAnalyticsService } from './admin.analytics.service'
import { UseGuards, UsePipes, ValidationPipe } from '@nestjs/common'
import { CitiesAnalyticsDto, PeriodStockAnalyticsDto, DateRangeStockAnalyticsDto } from '../dto/analytics.dto'
import { WebsocketGuard } from '../guards/websocket.guard';

@UsePipes(new ValidationPipe({
    stopAtFirstError: true,
    exceptionFactory: (errors) => {
        const constraints = errors[0]?.constraints || {}
        const message = Object.values(constraints)[0] || 'validation failed'
        return new WsException(message)
    }
}))
@WebSocketGateway({ cors: {origin: `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}`, credentials: true} })
export class AdminGateway implements OnGatewayInit, OnGatewayConnection {
    constructor( private analyticsService: AdminAnalyticsService, private WsGuard: WebsocketGuard ) {}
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

    @SubscribeMessage('analytics')
    @UseGuards(WebsocketGuard)
    async getAnalytics() {
        return await this.analyticsService.getAnalyticsService()
    }

    @SubscribeMessage('period-stock-analytics')
    @UseGuards(WebsocketGuard) 
    async getPeriodStockAnalytics(@MessageBody() dto: PeriodStockAnalyticsDto) {
        return await this.analyticsService.getPeriodStockAnalyticsService(dto)
    }

    @SubscribeMessage('date-range-stock-analytics')
    @UseGuards(WebsocketGuard)
    async getDateRangeStockAnalytics(@MessageBody() dto: DateRangeStockAnalyticsDto) {
        return await this.analyticsService.getDateRangeStockAnalyticsService(dto)
    }

    @SubscribeMessage('cities-analytics')
    @UseGuards(WebsocketGuard)
    async getCitiesAnalytics(@MessageBody() dto: CitiesAnalyticsDto) {
        return await this.analyticsService.getCitiesAnalyticsService(dto)
    }

    async sendAnalytics() {
        const data = await this.analyticsService.getAnalyticsService()
        this.server.to('admins').emit('data', data)
        return { message: 'Analytics notified' }
    }
}
