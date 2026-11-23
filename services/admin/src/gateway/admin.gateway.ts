import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, OnGatewayConnection, WsException, OnGatewayInit } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { AdminAnalyticsService } from './admin.analytics.service'
import { UseGuards, UsePipes, ValidationPipe } from '@nestjs/common'
import { CitiesAnalyticsDto, DateRangeStockAnalyticsDto, RegionAnalyticsDto, UsersAnalyticsDto } from '../dto/analytics.dto'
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
        if (!client.data.exp)
            throw new WsException("Can't establish the connection")
        client.join('admins')
        const timer = setTimeout(() => client.disconnect(true), client.data.exp * 1000 - Date.now())
        client.on('disconnect', () => clearTimeout(timer))
    }

    async sendAnalytics() {
        const data = await this.analyticsService.getAnalyticsService()
        this.server.to('admins').emit('data', data)
        return { message: 'Analytics notified' }
    }

    @SubscribeMessage('analytics')
    @UseGuards(WebsocketGuard)
    async getAnalytics() {
        return await this.analyticsService.getAnalyticsService()
    }

    @SubscribeMessage('period-stock-analytics')
    @UseGuards(WebsocketGuard)
    async getPeriodStockAnalytics(@MessageBody() dto: DateRangeStockAnalyticsDto) {
        return await this.analyticsService.getDateRangeStockAnalyticsService(dto)
    }

    @SubscribeMessage('users-analytics')
    @UseGuards(WebsocketGuard)
    async getUsersAnalytics(@MessageBody() dto: UsersAnalyticsDto) {
        return await this.analyticsService.getUsersAnalyticsService(dto)
    }

    @SubscribeMessage('regions-analytics')
    @UseGuards(WebsocketGuard)
    async getRegionsAnalytics(@MessageBody() dto: RegionAnalyticsDto) {
        return await this.analyticsService.getRegionsAnalyticsService(dto)
    }

    @SubscribeMessage('cities-analytics')
    @UseGuards(WebsocketGuard)
    async getCitiesAnalytics(@MessageBody() dto: CitiesAnalyticsDto) {
        return await this.analyticsService.getCitiesAnalyticsService(dto)
    }
}
