import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket, OnGatewayConnection, WsException, OnGatewayInit } from '@nestjs/websockets'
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
        const sockets = await this.server.in('admins').fetchSockets()
        for (const socket of sockets) {
            const data = await this.analyticsService.getAnalyticsService(socket.data)
            socket.emit('data', data)
        }
        return { message: 'Analytics notified' }
    }

    @SubscribeMessage('analytics')
    @UseGuards(WebsocketGuard)
    async getAnalytics(@ConnectedSocket() client: Socket) {
        return await this.analyticsService.getAnalyticsService(client.data)
    }

    @SubscribeMessage('period-stock-analytics')
    @UseGuards(WebsocketGuard)
    async getPeriodStockAnalytics(@MessageBody() dto: DateRangeStockAnalyticsDto, @ConnectedSocket() client: Socket) {
        const result = await this.analyticsService.getDateRangeStockAnalyticsService(dto)
        client.data.productsFilter = dto
        return result
    }

    @SubscribeMessage('users-analytics')
    @UseGuards(WebsocketGuard)
    async getUsersAnalytics(@MessageBody() dto: UsersAnalyticsDto, @ConnectedSocket() client: Socket) {
        const result = await this.analyticsService.getUsersAnalyticsService(dto)
        client.data.usersFilter = dto
        return result
    }

    @SubscribeMessage('regions-analytics')
    @UseGuards(WebsocketGuard)
    async getRegionsAnalytics(@MessageBody() dto: RegionAnalyticsDto, @ConnectedSocket() client: Socket) {
        const result = await this.analyticsService.getRegionsAnalyticsService(dto)
        client.data.regionsFilter = dto
        return result
    }

    @SubscribeMessage('cities-analytics')
    @UseGuards(WebsocketGuard)
    async getCitiesAnalytics(@MessageBody() dto: CitiesAnalyticsDto, @ConnectedSocket() client: Socket) {
        const result = await this.analyticsService.getCitiesAnalyticsService(dto)
        client.data.citiesFilter = dto
        return result
    }
}
