import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { RoomsService, Room } from './rooms.service';

@WebSocketGateway({ cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true } })
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(
    private readonly roomsService: RoomsService,
    private readonly jwtService: JwtService,
  ) {}

  handleConnection(client: Socket) {
    const token = client.handshake.headers.cookie
      ?.split(';')
      .find((c) => c.trim().startsWith('jwt='))
      ?.split('=')[1];

    if (!token) { client.disconnect(); return; }

    try {
      client.data.user = this.jwtService.verify(token);
    } catch (_e) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const { room, userId, hostDisconnectedWhileWaiting } = this.roomsService.handleDisconnect(client.id);
    if (!room || !userId) return;

    if (hostDisconnectedWhileWaiting) {
      this.server.to(room.code).emit('room_closed');
    } else {
      this.server.to(room.code).emit('player_disconnected', { userId });
      this.server.to(room.code).emit('room_state', this.serialize(room));
    }
  }

  @SubscribeMessage('join_room')
  handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() payload: { code: string }) {
    const { sub: userId, name, picture } = client.data.user;
    const room = this.roomsService.joinRoom(payload.code, { userId, name, picture, socketId: client.id });
    if (!room) { client.emit('error', { message: 'Cannot join room' }); return; }
    client.join(room.code);
    this.server.to(room.code).emit('room_state', this.serialize(room));
  }

  @SubscribeMessage('player_ready')
  handlePlayerReady(@ConnectedSocket() client: Socket) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) { client.emit('error', { message: 'Not in a room' }); return; }
    const room = this.roomsService.setReady(roomCode, client.data.user.sub);
    if (!room) { client.emit('error', { message: 'Cannot mark ready' }); return; }
    this.server.to(roomCode).emit('room_state', this.serialize(room));
  }

  @SubscribeMessage('race_start')
  handleRaceStart(@ConnectedSocket() client: Socket) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) return;
    const room = this.roomsService.startRace(roomCode, client.data.user.sub);
    if (!room) { client.emit('error', { message: 'Cannot start race' }); return; }
    this.server.to(roomCode).emit('race_start', { sentence: room.sentence, startsAt: Date.now() + 3000 });
    this.server.to(roomCode).emit('room_state', this.serialize(room));
  }

  @SubscribeMessage('typing_progress')
  handleTypingProgress(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { progress: number; wpm: number; accuracy: number },
  ) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) return;
    const result = this.roomsService.updateProgress(roomCode, client.data.user.sub, payload.progress, payload.wpm, payload.accuracy);
    if (!result) { client.emit('error', { message: 'Cannot update progress' }); return; }
    const { room, playerJustFinished } = result;
    this.server.to(roomCode).emit('player_progress', { players: Array.from(room.players.values()) });
    if (playerJustFinished) {
      this.server.to(roomCode).emit('race_finish', { leaderboard: this.buildLeaderboard(room) });
    }
  }

  @SubscribeMessage('rematch')
  handleRematch(@ConnectedSocket() client: Socket) {
    const roomCode = this.getRoomCode(client);
    if (!roomCode) return;
    const room = this.roomsService.handleRematch(roomCode, client.data.user.sub);
    if (!room) { client.emit('error', { message: 'Cannot start rematch' }); return; }
    this.server.to(roomCode).emit('room_state', this.serialize(room));
  }

  private getRoomCode(client: Socket): string | null {
    for (const room of client.rooms) {
      if (room !== client.id) return room;
    }
    return null;
  }

  private serialize(room: Room) {
    return {
      code: room.code,
      hostId: room.hostId,
      sentence: room.sentence,
      status: room.status,
      raceStartedAt: room.raceStartedAt,
      players: Array.from(room.players.values()),
    };
  }

  private buildLeaderboard(room: Room) {
    return Array.from(room.players.values())
      .sort((a, b) => {
        if (a.finishedAt === null && b.finishedAt === null) return 0;
        if (a.finishedAt === null || a.finishedAt === -1) return 1;
        if (b.finishedAt === null || b.finishedAt === -1) return -1;
        return a.finishedAt - b.finishedAt;
      })
      .map((p) => ({
        ...p,
        finishTimeMs: p.finishedAt !== null && p.finishedAt !== -1 && room.raceStartedAt
          ? p.finishedAt - room.raceStartedAt
          : null,
      }));
  }
}
