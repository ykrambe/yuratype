import { Test } from '@nestjs/testing';
import { RoomsService } from './rooms.service';

describe('RoomsService', () => {
  let service: RoomsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({ providers: [RoomsService] }).compile();
    service = module.get(RoomsService);
  });

  describe('createRoom', () => {
    it('returns a room with 6-char code, correct hostId, and waiting status', () => {
      const room = service.createRoom('user1');
      expect(room.code).toHaveLength(6);
      expect(room.hostId).toBe('user1');
      expect(room.status).toBe('waiting');
      expect(room.players.size).toBe(0);
      expect(room.raceStartedAt).toBeNull();
    });

    it('generates unique codes for different rooms', () => {
      const a = service.createRoom('u1');
      const b = service.createRoom('u2');
      expect(a.code).not.toBe(b.code);
    });
  });

  describe('getRoom', () => {
    it('returns the room by code', () => {
      const room = service.createRoom('u1');
      expect(service.getRoom(room.code)).toBe(room);
    });

    it('returns null for an unknown code', () => {
      expect(service.getRoom('XXXXXX')).toBeNull();
    });
  });

  describe('joinRoom', () => {
    it('adds a player to a waiting room', () => {
      const room = service.createRoom('host');
      const result = service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: 'pic.jpg', socketId: 's1' });
      expect(result).not.toBeNull();
      const player = result!.players.get('p1')!;
      expect(player.name).toBe('Alice');
      expect(player.isReady).toBe(false);
      expect(player.progress).toBe(0);
      expect(player.finishedAt).toBeNull();
    });

    it('returns null for an unknown room code', () => {
      expect(service.joinRoom('XXXXXX', { userId: 'p1', name: 'A', picture: '', socketId: 's1' })).toBeNull();
    });

    it('returns null if the room already has 4 players', () => {
      const room = service.createRoom('host');
      for (let i = 0; i < 4; i++) {
        service.joinRoom(room.code, { userId: `p${i}`, name: `P${i}`, picture: '', socketId: `s${i}` });
      }
      expect(service.joinRoom(room.code, { userId: 'p5', name: 'P5', picture: '', socketId: 's5' })).toBeNull();
    });

    it('returns null if the room status is not waiting', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 's0' });
      // Force status to racing directly since startRace is not implemented yet
      const r = service.getRoom(room.code)!;
      (r as any).status = 'racing';
      expect(service.joinRoom(room.code, { userId: 'p2', name: 'P2', picture: '', socketId: 's2' })).toBeNull();
    });
  });

  describe('setReady', () => {
    it('marks the player as ready', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.setReady(room.code, 'p1');
      expect(room.players.get('p1')?.isReady).toBe(true);
    });

    it('returns null for an unknown room', () => {
      expect(service.setReady('XXXXXX', 'p1')).toBeNull();
    });
  });
});
