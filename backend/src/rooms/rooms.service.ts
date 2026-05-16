import { Injectable } from '@nestjs/common';

export interface Player {
  userId: string;
  name: string;
  picture: string;
  socketId: string;
  isReady: boolean;
  progress: number;
  wpm: number;
  accuracy: number;
  finishedAt: number | null;
}

export interface Room {
  code: string;
  hostId: string;
  sentence: string;
  status: 'waiting' | 'racing' | 'finished';
  players: Map<string, Player>;
  raceStartedAt: number | null;
}

@Injectable()
export class RoomsService {
  private rooms = new Map<string, Room>();

  createRoom(hostId: string): Room {
    const code = this.generateCode();
    const room: Room = { code, hostId, sentence: '', status: 'waiting', players: new Map(), raceStartedAt: null };
    this.rooms.set(code, room);
    return room;
  }

  getRoom(code: string): Room | null {
    return this.rooms.get(code) ?? null;
  }

  joinRoom(
    code: string,
    player: Pick<Player, 'userId' | 'name' | 'picture' | 'socketId'>,
  ): Room | null {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'waiting' || room.players.size >= 4) return null;
    room.players.set(player.userId, { ...player, isReady: false, progress: 0, wpm: 0, accuracy: 100, finishedAt: null });
    return room;
  }

  setReady(code: string, userId: string): Room | null {
    const room = this.rooms.get(code);
    if (!room) return null;
    const player = room.players.get(userId);
    if (!player) return null;
    player.isReady = true;
    return room;
  }

  startRace(_code: string, _hostId: string): Room | null { throw new Error('not implemented'); }
  updateProgress(_code: string, _userId: string, _progress: number, _wpm: number, _accuracy: number): { room: Room; firstFinish: boolean; playerJustFinished: boolean } | null { throw new Error('not implemented'); }
  handleDisconnect(_socketId: string): { room: Room | null; userId: string | null; hostDisconnectedWhileWaiting: boolean } { throw new Error('not implemented'); }
  handleRematch(_code: string, _hostId: string): Room | null { throw new Error('not implemented'); }

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code: string;
    do {
      code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    } while (this.rooms.has(code));
    return code;
  }
}
