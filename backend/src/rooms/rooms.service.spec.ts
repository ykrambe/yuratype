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

  describe('startRace', () => {
    it('sets status to racing, assigns a sentence, and records raceStartedAt', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 's0' });
      const result = service.startRace(room.code, 'host');
      expect(result?.status).toBe('racing');
      expect(result?.sentence.length).toBeGreaterThan(0);
      expect(result?.raceStartedAt).not.toBeNull();
    });

    it('returns null if caller is not the host', () => {
      const room = service.createRoom('host');
      expect(service.startRace(room.code, 'nothost')).toBeNull();
    });

    it('returns null if room status is not waiting', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 's0' });
      service.startRace(room.code, 'host');
      expect(service.startRace(room.code, 'host')).toBeNull();
    });
  });

  describe('updateProgress', () => {
    let roomCode: string;

    beforeEach(() => {
      const room = service.createRoom('host');
      roomCode = room.code;
      service.joinRoom(roomCode, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.joinRoom(roomCode, { userId: 'p2', name: 'Bob', picture: '', socketId: 's2' });
      service.startRace(roomCode, 'host');
    });

    it('updates player progress, wpm, and accuracy', () => {
      const result = service.updateProgress(roomCode, 'p1', 50, 60, 95);
      expect(result?.room.players.get('p1')?.progress).toBe(50);
      expect(result?.room.players.get('p1')?.wpm).toBe(60);
      expect(result?.room.players.get('p1')?.accuracy).toBe(95);
      expect(result?.playerJustFinished).toBe(false);
    });

    it('sets playerJustFinished=true and firstFinish=true when first player reaches 100', () => {
      const result = service.updateProgress(roomCode, 'p1', 100, 80, 98);
      expect(result?.playerJustFinished).toBe(true);
      expect(result?.firstFinish).toBe(true);
      expect(result?.room.status).toBe('finished');
    });

    it('sets playerJustFinished=true and firstFinish=false for a subsequent finisher', () => {
      service.updateProgress(roomCode, 'p1', 100, 80, 98);
      const result = service.updateProgress(roomCode, 'p2', 100, 70, 95);
      expect(result?.playerJustFinished).toBe(true);
      expect(result?.firstFinish).toBe(false);
    });

    it('returns null if room status is waiting', () => {
      const room = service.createRoom('host2');
      service.joinRoom(room.code, { userId: 'px', name: 'X', picture: '', socketId: 'sx' });
      expect(service.updateProgress(room.code, 'px', 50, 60, 95)).toBeNull();
    });
  });

  describe('handleDisconnect', () => {
    it('marks player as DNF and returns room and userId', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 'sh' });
      service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.startRace(room.code, 'host');
      const { room: r, userId, hostDisconnectedWhileWaiting } = service.handleDisconnect('s1');
      expect(userId).toBe('p1');
      expect(r?.players.get('p1')?.finishedAt).toBe(-1);
      expect(hostDisconnectedWhileWaiting).toBe(false);
    });

    it('deletes room and returns hostDisconnectedWhileWaiting=true when host disconnects while waiting', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 'sh' });
      const { hostDisconnectedWhileWaiting } = service.handleDisconnect('sh');
      expect(hostDisconnectedWhileWaiting).toBe(true);
      expect(service.getRoom(room.code)).toBeNull();
    });

    it('returns null room if socketId is not found', () => {
      const { room, userId } = service.handleDisconnect('unknown');
      expect(room).toBeNull();
      expect(userId).toBeNull();
    });
  });

  describe('handleRematch', () => {
    it('resets room to waiting and clears all player progress and ready state', () => {
      const room = service.createRoom('host');
      service.joinRoom(room.code, { userId: 'host', name: 'Host', picture: '', socketId: 'sh' });
      service.joinRoom(room.code, { userId: 'p1', name: 'Alice', picture: '', socketId: 's1' });
      service.setReady(room.code, 'p1');
      service.startRace(room.code, 'host');
      service.updateProgress(room.code, 'p1', 100, 80, 98);

      const result = service.handleRematch(room.code, 'host');
      expect(result?.status).toBe('waiting');
      expect(result?.sentence).toBe('');
      expect(result?.raceStartedAt).toBeNull();
      const p1 = result?.players.get('p1')!;
      expect(p1.progress).toBe(0);
      expect(p1.finishedAt).toBeNull();
      expect(p1.isReady).toBe(false);
    });

    it('returns null if caller is not the host', () => {
      const room = service.createRoom('host');
      expect(service.handleRematch(room.code, 'nothost')).toBeNull();
    });
  });
});
