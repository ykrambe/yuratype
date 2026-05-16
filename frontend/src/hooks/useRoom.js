import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL

function throttle(fn, delay) {
  let last = 0
  return (...args) => {
    const now = Date.now()
    if (now - last >= delay) { last = now; fn(...args) }
  }
}

export function useRoom(roomCode) {
  const { user } = useAuth()
  const socketRef = useRef(null)
  const [room, setRoom] = useState(null)
  const [error, setError] = useState(null)
  const [roomClosed, setRoomClosed] = useState(false)

  useEffect(() => {
    setError(null)
    const socket = io(API_URL, { withCredentials: true })
    socketRef.current = socket

    socket.on('connect', () => socket.emit('join_room', { code: roomCode }))
    socket.on('room_state', (data) => setRoom(data))
    socket.on('player_progress', ({ players }) =>
      setRoom((prev) => prev ? { ...prev, players } : prev))
    socket.on('race_start', ({ sentence }) =>
      setRoom((prev) => prev ? { ...prev, status: 'racing', sentence } : prev))
    socket.on('race_finish', ({ leaderboard }) =>
      setRoom((prev) => prev ? { ...prev, status: 'finished', leaderboard } : prev))
    socket.on('player_disconnected', ({ userId }) =>
      setRoom((prev) => prev
        ? { ...prev, players: prev.players.map((p) => p.userId === userId ? { ...p, finishedAt: -1 } : p) }
        : prev))
    socket.on('room_closed', () => setRoomClosed(true))
    socket.on('error', (data) => setError(data.message))

    return () => socket.disconnect()
  }, [roomCode])

  const sendReady = useCallback(() => socketRef.current?.emit('player_ready'), [])
  const startRace = useCallback(() => socketRef.current?.emit('race_start'), [])
  const sendRematch = useCallback(() => socketRef.current?.emit('rematch'), [])
  const leaveRoom = useCallback(() => {
    socketRef.current?.disconnect()
    setRoom(null)
  }, [])
  const sendProgress = useRef(throttle((progress, wpm, accuracy) =>
    socketRef.current?.emit('typing_progress', { progress, wpm, accuracy }), 100)).current

  const isHost = !!(user && room && room.hostId === user.id)

  return { room, error, roomClosed, isHost, sendReady, startRace, sendRematch, sendProgress, leaveRoom }
}
