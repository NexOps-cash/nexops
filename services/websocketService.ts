import { EventEmitter } from 'events';
import type { MCPContext, MCPRequest, MCPResponse } from '../types/mcp';

export type { MCPResponse };

function defaultWsUrl(): string {
  const base = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.trim() || 'http://localhost:3000';
  return base.replace(/^http/, 'ws') + '/ws/generate';
}

class WebSocketService extends EventEmitter {
  private socket: WebSocket | null = null;
  private url: string = defaultWsUrl();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(url?: string) {
    if (url) this.url = url;
    this.reconnectAttempts = 0;

    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    try {
      this.socket = new WebSocket(this.url);

      this.socket.onopen = () => {
        console.log('MCP WebSocket connected');
        this.reconnectAttempts = 0;
        this.emit('connected');
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as MCPResponse;
          this.emit('message', data);
          if (data.type === 'success') {
            this.emit('generation_complete', data);
          }
        } catch (e) {
          console.error('Failed to parse WS message', e);
        }
      };

      this.socket.onclose = () => {
        this.emit('disconnected');
        this.attemptReconnect();
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', error);
      };
    } catch (e) {
      console.error('Connection failed:', e);
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => this.connect(), 3000);
    }
  }

  /** Full MCP envelope — primary transport for all actions. */
  sendMCP(request: MCPRequest): string | false {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.error('WebSocket not connected');
      return false;
    }
    const request_id = request.request_id || crypto.randomUUID();
    const envelope: MCPRequest = { ...request, request_id };
    this.socket.send(JSON.stringify(envelope));
    return request_id;
  }

  /**
   * Fast generate wrapper — builds full envelope per backend contract.
   * session_id belongs in payload; BYOK keys in context only.
   */
  sendIntent(prompt: string, _history: unknown[] = [], context?: MCPContext, sessionId?: string): string | false {
    return this.sendMCP({
      action: 'generate',
      payload: {
        user_request: prompt,
        ...(sessionId ? { session_id: sessionId } : {}),
      },
      context: {
        interactive: false,
        resolution_mode: 'non_interactive',
        security_level: 'high',
        ...context,
      },
    });
  }

  disconnect() {
    this.socket?.close();
  }

  isConnected() {
    return this.socket?.readyState === WebSocket.OPEN;
  }
}

export const websocketService = new WebSocketService();
