/**
 * Socket.IO client — single shared connection for realtime messages.
 */

import { io } from 'socket.io-client';
import { getAccessToken } from './auth.storage.js';
import { socketUrl as resolveSocketUrl } from '../lib/publicEnv.js';

const socketUrl = resolveSocketUrl();

/** @type {import('socket.io-client').Socket|null} */
let socket = null;

/**
 * Connect or return existing socket (auth token from storage).
 * @returns {import('socket.io-client').Socket|null}
 */
export function getSocket() {
  const token = getAccessToken();
  if (!token) return null;

  if (socket?.connected) return socket;

  if (socket) {
    socket.auth = { token };
    socket.connect();
    return socket;
  }

  socket = io(socketUrl, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  return socket;
}

/** Disconnect and clear socket instance (logout). */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * @param {number|string|null} threadId
 */
export function joinThreadRoom(threadId) {
  const s = getSocket();
  if (s && threadId) s.emit('thread:join', threadId);
}

/**
 * @param {number|string|null} threadId
 */
export function leaveThreadRoom(threadId) {
  const s = getSocket();
  if (s && threadId) s.emit('thread:leave', threadId);
}

export default getSocket;
