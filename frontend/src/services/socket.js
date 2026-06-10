function resolveWebSocketURL() {
  const explicit = import.meta.env.VITE_WS_URL;
  if (explicit) {
    return `${explicit.replace(/\/$/, '')}/ws`;
  }
  if (typeof window === 'undefined') return 'ws://localhost:8000/ws';
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export function createSocket({ onMessage, onOpen, onClose } = {}) {
  let socket;
  let reconnectTimer;
  let intentionallyClosed = false;
  const url = resolveWebSocketURL();

  const connect = () => {
    socket = new WebSocket(url);

    socket.onopen = () => {
      if (onOpen) onOpen();
    };

    socket.onmessage = (event) => {
      if (!onMessage) return;
      try {
        const payload = JSON.parse(event.data);
        onMessage(payload);
      } catch (err) {
        // ignore non-JSON frames
      }
    };

    socket.onclose = () => {
      if (onClose) onClose();
      if (!intentionallyClosed) {
        reconnectTimer = setTimeout(connect, 2500);
      }
    };

    socket.onerror = () => {
      try {
        socket?.close();
      } catch (err) {
        // noop
      }
    };
  };

  connect();

  return {
    close() {
      intentionallyClosed = true;
      clearTimeout(reconnectTimer);
      try {
        socket?.close();
      } catch (err) {
        // noop
      }
    },
  };
}
