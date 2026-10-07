import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { AdminService } from './admin.service'
import { UseGuards } from '@nestjs/common'

@WebSocketGateway({
    cors: {origin: `${process.env.NEXT_PUBLIC_ADMIN_FRONTEND_URL}`, credentials: true}
})
export class AdminGateway implements OnGatewayConnection, OnGatewayDisconnect {
    constructor( private adminService: AdminService ) {}
    @WebSocketServer() server!: Server

    handleConnection(client: Socket) {
        console.log('client', client.id,'connected')
        client.join('admins')
    }

    handleDisconnect(client: Socket) {
        console.log('client', client.id, 'disconnected')
    }

    @SubscribeMessage('analytics')
    async getAnalytics() {
        return await this.adminService.getAnalyticsService()
    }

    async sendAnalytics() {
        const data = await this.adminService.getAnalyticsService()
        this.server.to('admins').emit('data', data)
    }
}