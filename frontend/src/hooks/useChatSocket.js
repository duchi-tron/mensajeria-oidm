import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "../services/api.js";

export function useChatSocket(token, onMessage) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState("");
  const [connectionCount, setConnectionCount] = useState(0);

  useEffect(() => {
    const socket = io(BACKEND_URL, { auth: { token }, autoConnect: false });
    socketRef.current = socket;

    function onConnect() {
      setConnected(true);
      setConnectionError("");
      setConnectionCount((count) => count + 1);
    }
    function onDisconnect() {
      setConnected(false);
    }
    function onError(error) {
      setConnectionError(error.message);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onError);
    socket.on("message:new", onMessage);
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onError);
      socket.off("message:new", onMessage);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, onMessage]);

  const joinConversation = useCallback((conversationId) => {
    const socket = socketRef.current;
    if (socket?.connected && conversationId) {
      socket.emit("conversation:join", { conversationId });
    }
  }, []);

  const leaveConversation = useCallback((conversationId) => {
    const socket = socketRef.current;
    if (socket?.connected && conversationId) {
      socket.emit("conversation:leave", { conversationId });
    }
  }, []);

  function send(conversationId, content) {
    const socket = socketRef.current;
    if (!socket?.connected)
      return Promise.reject(new Error("El chat está desconectado."));
    return new Promise((resolve, reject) => {
      socket
        .timeout(5000)
        .emit("message:send", { conversationId, content }, (err, result) => {
          if (err) {
            reject(
              new Error(
                "No llegó la confirmación. Reabre el chat o recarga para consultar el historial antes de reenviar."
              )
            );
            return;
          }
          if (result?.ok === false || result?.error) {
            reject(
              new Error(
                result?.error || result?.message || "El servidor rechazó el mensaje."
              )
            );
            return;
          }
          const savedMessage =
            result?.data || result?.message || (result?.id ? result : null);
          if (!savedMessage) {
            reject(new Error("El servidor rechazó el mensaje."));
          } else {
            resolve(savedMessage);
          }
        });
    });
  }

  return {
    connected,
    connectionError,
    connectionCount,
    send,
    joinConversation,
    leaveConversation,
  };
}