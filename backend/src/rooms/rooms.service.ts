import { Injectable } from '@nestjs/common';
import { multiplayerSentences } from './sentences';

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

  startRace(code: string, hostId: string): Room | null {
    const room = this.rooms.get(code);
    if (!room || room.hostId !== hostId || room.status !== 'waiting') return null;
    room.sentence = multiplayerSentences[Math.floor(Math.random() * multiplayerSentences.length)];
    room.status = 'racing';
    room.raceStartedAt = Date.now();
    return room;
  }

  updateProgress(
    code: string,
    userId: string,
    progress: number,
    wpm: number,
    accuracy: number,
  ): { room: Room; firstFinish: boolean; playerJustFinished: boolean } | null {
    const room = this.rooms.get(code);
    if (!room || room.status === 'waiting') return null;
    const player = room.players.get(userId);
    if (!player) return null;

    player.progress = progress;
    player.wpm = wpm;
    player.accuracy = accuracy;

    let firstFinish = false;
    let playerJustFinished = false;

    if (progress >= 100 && player.finishedAt === null) {
      player.finishedAt = Date.now();
      playerJustFinished = true;
      if (room.status === 'racing') {
        room.status = 'finished';
        firstFinish = true;
      }
    }

    return { room, firstFinish, playerJustFinished };
  }

  handleDisconnect(socketId: string): { room: Room | null; userId: string | null; hostDisconnectedWhileWaiting: boolean } {
    for (const room of this.rooms.values()) {
      for (const player of room.players.values()) {
        if (player.socketId === socketId) {
          const userId = player.userId;
          player.finishedAt = -1;

          if (room.hostId === userId && room.status === 'waiting') {
            this.rooms.delete(room.code);
            return { room, userId, hostDisconnectedWhileWaiting: true };
          }

          return { room, userId, hostDisconnectedWhileWaiting: false };
        }
      }
    }
    return { room: null, userId: null, hostDisconnectedWhileWaiting: false };
  }

  handleRematch(code: string, hostId: string): Room | null {
    const room = this.rooms.get(code);
    if (!room || room.hostId !== hostId) return null;

    room.status = 'waiting';
    room.sentence = '';
    room.raceStartedAt = null;
    for (const player of room.players.values()) {
      player.isReady = false;
      player.progress = 0;
      player.wpm = 0;
      player.accuracy = 100;
      player.finishedAt = null;
    }
    return room;
  }

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code: string;
    do {
      code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    } while (this.rooms.has(code));
    return code;
  }
}
