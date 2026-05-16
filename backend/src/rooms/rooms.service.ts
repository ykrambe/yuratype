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
  finishedAt: number | null; // ms timestamp, or -1 for DNF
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

  createRoom(_hostId: string): Room {
    throw new Error('not implemented');
  }
}

// suppress unused import warning — sentences will be used in implementation
void multiplayerSentences;
