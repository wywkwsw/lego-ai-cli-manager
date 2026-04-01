import { useCallback, useEffect, useReducer, useState } from "react";
import type { ClientMessage, ServerMessage } from "@ai-cli-manager/shared";

export type WsConnectionStatus = "connecting" | "open" | "closed" | "error";

type ServerMessageType = ServerMessage["type"];

type Handler = (message: ServerMessage) => void;

const listenersByType = new Map<ServerMessageType, Set<Handler>>();
const lastMessageSubscribers = new Set<(message: ServerMessage) => void>();
const statusSubscribers = new Set<() => void>();

let socket: WebSocket | null = null;
let refCount = 0;
let reconnectTimer: number | null = null;
let backoffMs = 1000;
const maxBackoffMs = 30_000;

let clientStatus: WsConnectionStatus = "connecting";

function setClientStatus(next: WsConnectionStatus) {
  clientStatus = next;
  statusSubscribers.forEach((fn) => fn());
}

function getWsUrl(): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws`;
}

function clearReconnect() {
  if (reconnectTimer !== null) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function dispatchServerMessage(message: ServerMessage) {
  lastMessageSubscribers.forEach((fn) => fn(message));
  const set = listenersByType.get(message.type);
  if (set) {
    set.forEach((fn) => fn(message));
  }
}

function scheduleReconnect() {
  clearReconnect();
  reconnectTimer = window.setTimeout(() => {
    reconnectTimer = null;
    backoffMs = Math.min(maxBackoffMs, backoffMs * 2);
    openSocket();
  }, backoffMs);
}

function openSocket() {
  if (
    socket?.readyState === WebSocket.OPEN ||
    socket?.readyState === WebSocket.CONNECTING
  ) {
    return;
  }

  setClientStatus("connecting");
  const ws = new WebSocket(getWsUrl());
  socket = ws;

  ws.onopen = () => {
    backoffMs = 1000;
    setClientStatus("open");
  };

  ws.onmessage = (ev) => {
    try {
      const data = typeof ev.data === "string" ? ev.data : "";
      const parsed = JSON.parse(data) as ServerMessage;
      if (parsed && typeof parsed === "object" && "type" in parsed) {
        dispatchServerMessage(parsed);
      }
    } catch {
      /* ignore malformed */
    }
  };

  ws.onerror = () => {
    setClientStatus("error");
  };

  ws.onclose = () => {
    socket = null;
    setClientStatus("closed");
    if (refCount > 0) {
      scheduleReconnect();
    }
  };
}

function acquire() {
  refCount += 1;
  if (refCount === 1) {
    backoffMs = 1000;
    clearReconnect();
    openSocket();
  }
}

function release() {
  refCount = Math.max(0, refCount - 1);
  if (refCount === 0) {
    clearReconnect();
    if (socket) {
      socket.onclose = null;
      socket.close();
      socket = null;
    }
    setClientStatus("closed");
  }
}

function sendRaw(message: ClientMessage) {
  if (socket?.readyState !== WebSocket.OPEN) {
    return;
  }
  socket.send(JSON.stringify(message));
}

export const useWebSocket = () => {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const [lastMessage, setLastMessage] = useState<ServerMessage | null>(null);

  useEffect(() => {
    const onStatus = () => rerender();
    statusSubscribers.add(onStatus);
    acquire();
    return () => {
      statusSubscribers.delete(onStatus);
      release();
    };
  }, []);

  useEffect(() => {
    const onLast = (msg: ServerMessage) => {
      setLastMessage(msg);
    };
    lastMessageSubscribers.add(onLast);
    return () => {
      lastMessageSubscribers.delete(onLast);
    };
  }, []);

  const send = useCallback((message: ClientMessage) => {
    sendRaw(message);
  }, []);

  const subscribe = useCallback(
    (type: ServerMessageType, callback: Handler) => {
      let set = listenersByType.get(type);
      if (!set) {
        set = new Set();
        listenersByType.set(type, set);
      }
      set.add(callback);
      return () => {
        const s = listenersByType.get(type);
        if (!s) return;
        s.delete(callback);
        if (s.size === 0) {
          listenersByType.delete(type);
        }
      };
    },
    [],
  );

  return {
    status: clientStatus,
    send,
    lastMessage,
    subscribe,
  };
};
