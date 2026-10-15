import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket, OnGatewayConnection, OnGatewayDisconnect, WsException } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { AdminService } from './admin.service'
import { UseGuards, UsePipes, ValidationPipe } from '@nestjs/common'
import { listedProductsBarDto } from '../dto/admin.dto'

@WebSocketGateway({
    cors: {origin: `${process.env.NEXT_PUBLIC_ADMIN_FRONTEND_URL}`, credentials: true}
})
export class AdminGateway implements OnGatewayConnection, OnGatewayDisconnect {
    constructor( private adminService: AdminService ) {}
    @WebSocketServer() server!: Server
    
    handleConnection(client: Socket) {
        // console.log('client', client.id,'connected')
        client.join('admins')
    }
    
    handleDisconnect(client: Socket) {
        // console.log('client', client.id, 'disconnected')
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
    async getAnalytics(@MessageBody() dto: listedProductsBarDto) {
        return await this.adminService.getAnalyticsService(dto)
    }

    async sendAnalytics() {
        const data = await this.adminService.getAnalyticsService({period: 'year', inStock: true, region: 'Tanger-Tetouan-Al Hoceima'})
        this.server.to('admins').emit('data', data)
    }
}
