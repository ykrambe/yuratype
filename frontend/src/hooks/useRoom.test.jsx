import { renderHook, act } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockSocket = {
  on: vi.fn(),
  emit: vi.fn(),
  disconnect: vi.fn(),
}

vi.mock('socket.io-client', () => ({ io: vi.fn(() => mockSocket) }))
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user1', name: 'Alice', picture: 'pic.jpg' } }),
}))

function getHandler(event) {
  const call = mockSocket.on.mock.calls.find(([e]) => e === event)
  return call?.[1]
}

import { useRoom } from './useRoom'

describe('useRoom', () => {
  beforeEach(() => vi.clearAllMocks())

  it('emits join_room with the room code on connect', () => {
    renderHook(() => useRoom('ABC123'))
    act(() => getHandler('connect')?.())
    expect(mockSocket.emit).toHaveBeenCalledWith('join_room', { code: 'ABC123' })
  })

  it('sets room state when room_state event fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    const mockRoom = { code: 'ABC123', hostId: 'host1', status: 'waiting', sentence: '', players: [] }
    act(() => getHandler('room_state')?.(mockRoom))
    expect(result.current.room).toEqual(mockRoom)
  })

  it('updates status and sentence when race_start fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'host1', status: 'waiting', sentence: '', players: [] }))
    act(() => getHandler('race_start')?.({ sentence: 'hello world', startsAt: Date.now() + 3000 }))
    expect(result.current.room?.status).toBe('racing')
    expect(result.current.room?.sentence).toBe('hello world')
  })

  it('sets status to finished when race_finish fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'host1', status: 'racing', sentence: 'hi', players: [] }))
    act(() => getHandler('race_finish')?.({ leaderboard: [] }))
    expect(result.current.room?.status).toBe('finished')
    expect(result.current.room?.leaderboard).toEqual([])
  })

  it('updates players list when player_progress fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'host1', status: 'racing', sentence: 'hi', players: [] }))
    const players = [{ userId: 'p1', progress: 50, wpm: 40 }]
    act(() => getHandler('player_progress')?.({ players }))
    expect(result.current.room?.players).toEqual(players)
  })

  it('returns isHost=true when current user is the host', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'user1', status: 'waiting', sentence: '', players: [] }))
    expect(result.current.isHost).toBe(true)
  })

  it('disconnects socket on unmount', () => {
    const { unmount } = renderHook(() => useRoom('ABC123'))
    unmount()
    expect(mockSocket.disconnect).toHaveBeenCalled()
  })

  it('emits rematch event when sendRematch is called', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    act(() => result.current.sendRematch())
    expect(mockSocket.emit).toHaveBeenCalledWith('rematch')
  })

  it('marks disconnected player with finishedAt=-1 when player_disconnected fires', () => {
    const { result } = renderHook(() => useRoom('ABC123'))
    const players = [
      { userId: 'p1', progress: 50, wpm: 40, finishedAt: null },
      { userId: 'p2', progress: 30, wpm: 35, finishedAt: null },
    ]
    act(() => getHandler('room_state')?.({ code: 'ABC123', hostId: 'host1', status: 'racing', sentence: 'hi', players }))
    act(() => getHandler('player_disconnected')?.({ userId: 'p1' }))
    expect(result.current.room?.players.find((p) => p.userId === 'p1')?.finishedAt).toBe(-1)
    expect(result.current.room?.players.find((p) => p.userId === 'p2')?.finishedAt).toBeNull()
  })
})
