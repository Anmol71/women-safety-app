import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

import { UserRole } from '@/database/models/enums/user-role.enum';
import { JwtConfigOptions } from '@/services/authorization/config/jwt/jwt.config';
import { LoggerService } from '@/services/logger/logger.service';
import { SosAlert } from '@/database/models/sos-alert.model';
import { DangerZone } from '@/database/models/danger-zone.model';

export const ADMIN_ROOM = 'admin-room';
export const userRoom = (userId: string) => `user-${userId}`;

type JwtPayload = {
  sub: string;
  role: UserRole;
  username: string;
  email: string;
};

@WebSocketGateway({
  namespace: '/safety',
  cors: {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  },
})
export class SafetyGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly jwtConfig: JwtConfigOptions,
    private readonly loggerService: LoggerService,
  ) {
    this.loggerService.setContext(SafetyGateway.name);
  }

  async handleConnection(client: Socket) {
    try {
      const token =
        (client.handshake.auth['token'] as string) ||
        (client.handshake.headers['authorization'] as string)?.split(' ')[1];

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: this.jwtConfig.JWT_SECRET,
      });

      client.data['userId'] = payload.sub;
      client.data['role'] = payload.role;

      await client.join(userRoom(payload.sub));

      if (payload.role === UserRole.ADMIN) {
        await client.join(ADMIN_ROOM);
      }

      this.loggerService.log('Client connected', {
        clientId: client.id,
        userId: payload.sub,
      });
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.loggerService.log('Client disconnected', { clientId: client.id });
  }

  emitSosTriggered(alert: SosAlert) {
    this.server.to(ADMIN_ROOM).emit('sos:triggered', alert);
  }

  emitSosResolved(alert: SosAlert) {
    this.server.to(ADMIN_ROOM).emit('sos:resolved', alert);
  }

  emitNotification(userId: string, notification: Record<string, unknown>) {
    this.server.to(userRoom(userId)).emit('notification:new', notification);
  }

  emitDangerZoneApproved(dangerZone: DangerZone) {
    this.server.emit('dangerzone:approved', dangerZone);
  }
}
