import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'


@WebSocketGateway({cors: {origin: `${process.env.NEXT_PUBLIC_ADMIN_FRONTEND_URL}`}})
export class AnalyticsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer() server!: Server

    handleConnection(client: Socket) {
        console.log('client', client.id, 'connected')
    }

    handleDisconnect(client: Socket) {
        console.log('client', client.id, 'disconnected')
    }

    @SubscribeMessage('join')
    async joinAdminsRoom(@MessageBody() room: string, @ConnectedSocket() client: Socket) {
        await client.join(room)
        return { ok: true }
    }

    @SubscribeMessage('analytics')
    async sendAnalytics() {

    }
}