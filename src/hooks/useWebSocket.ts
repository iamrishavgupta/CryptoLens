"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface WebSocketConfig {
  url: string;
  protocols?: string | string[];
  options?: {
    reconnectInterval?: number;
    maxReconnectAttempts?: number;
    heartbeatInterval?: number;
  };
}

interface WebSocketState<T = unknown> {
  socket: WebSocket | null;
  lastMessage: T | null;
  readyState: number;
  error: Event | null;
}

export function useWebSocket<T = unknown>(config: WebSocketConfig) {
  const [state, setState] = useState<WebSocketState<T>>({
    socket: null,
    lastMessage: null,
    readyState: typeof WebSocket !== "undefined" ? WebSocket.CLOSED : 3,
    error: null,
  });

  const socketRef = useRef<WebSocket | null>(null);
  const unmountedRef = useRef(false);
  const reconnectAttempts = useRef(0);
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartbeatIntervalId = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    reconnectInterval = 3000,
    maxReconnectAttempts = 5,
    heartbeatInterval = 30000,
  } = config.options || {};

  const clearTimers = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
      reconnectTimeout.current = null;
    }
    if (heartbeatIntervalId.current) {
      clearInterval(heartbeatIntervalId.current);
      heartbeatIntervalId.current = null;
    }
  }, []);

  const disconnect = useCallback(() => {
    clearTimers();
    if (socketRef.current) {
      socketRef.current.onopen = null;
      socketRef.current.onmessage = null;
      socketRef.current.onclose = null;
      socketRef.current.onerror = null;
      socketRef.current.close();
      socketRef.current = null;
    }
  }, [clearTimers]);

  const connect = useCallback(() => {
    if (typeof window === "undefined" || unmountedRef.current) return;
    disconnect();

    try {
      const socket = new WebSocket(config.url, config.protocols);
      socketRef.current = socket;

      socket.onopen = () => {
        if (unmountedRef.current) return;
        setState((prev) => ({
          ...prev,
          socket,
          readyState: socket.readyState,
          error: null,
        }));
        reconnectAttempts.current = 0;

        if (heartbeatInterval > 0) {
          heartbeatIntervalId.current = setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify({ type: "ping" }));
            }
          }, heartbeatInterval);
        }
      };

      socket.onmessage = (event) => {
        if (unmountedRef.current) return;
        let message: T;
        try {
          message = JSON.parse(event.data);
        } catch {
          message = event.data as T;
        }
        setState((prev) => ({ ...prev, lastMessage: message }));
      };

      socket.onclose = () => {
        clearTimers();
        if (unmountedRef.current) return;
        setState((prev) => ({ ...prev, readyState: socket.readyState }));

        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current += 1;
          const backoff = Math.min(
            reconnectInterval * 2 ** (reconnectAttempts.current - 1),
            30000
          );
          reconnectTimeout.current = setTimeout(connect, backoff);
        }
      };

      socket.onerror = (error) => {
        if (unmountedRef.current) return;
        setState((prev) => ({ ...prev, error, readyState: socket.readyState }));
      };
    } catch (error) {
      setState((prev) => ({ ...prev, error: error as Event }));
    }
  }, [
    clearTimers,
    config.protocols,
    config.url,
    disconnect,
    heartbeatInterval,
    maxReconnectAttempts,
    reconnectInterval,
  ]);

  const sendMessage = useCallback((message: unknown) => {
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      const data =
        typeof message === "string" ? message : JSON.stringify(message);
      socket.send(data);
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    unmountedRef.current = false;
    connect();
    return () => {
      unmountedRef.current = true;
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    sendMessage,
    isConnecting:
      typeof WebSocket !== "undefined" &&
      state.readyState === WebSocket.CONNECTING,
    isConnected:
      typeof WebSocket !== "undefined" && state.readyState === WebSocket.OPEN,
    isDisconnected:
      typeof WebSocket !== "undefined" && state.readyState === WebSocket.CLOSED,
  };
}
