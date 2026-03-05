// src/hooks/useWebSocket.js
import { useEffect, useRef, useState, useCallback } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

/**
 * STOMP WebSocket hook for UYIR live tracking.
 *
 * Usage:
 *   const { connected, lastMessage, sendMessage } = useWebSocket(
 *     `/topic/tracking/${caseId}`
 *   );
 */
export default function useWebSocket(subscribeDestination) {
    const clientRef = useRef(null);
    const [connected, setConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!subscribeDestination) return;

        const token = localStorage.getItem('uyir_token');

        const stompClient = new Client({
            // SockJS transport (falls back to long-polling if WS blocked)
            webSocketFactory: () => new SockJS(
                `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/ws`
            ),

            // Attach JWT in STOMP CONNECT headers
            connectHeaders: {
                Authorization: token ? `Bearer ${token}` : '',
            },

            // Reconnect every 5 seconds on disconnect
            reconnectDelay: 5000,

            onConnect: () => {
                setConnected(true);
                setError(null);

                // Subscribe to the per-case tracking channel
                stompClient.subscribe(subscribeDestination, (stompMessage) => {
                    try {
                        const parsed = JSON.parse(stompMessage.body);
                        setLastMessage(parsed);
                    } catch (e) {
                        console.warn('WS parse error:', e);
                    }
                });
            },

            onDisconnect: () => setConnected(false),
            onStompError: (frame) => {
                setConnected(false);
                setError(frame.headers?.message || 'WebSocket error');
                console.error('STOMP error:', frame);
            },
        });

        stompClient.activate();
        clientRef.current = stompClient;

        return () => {
            stompClient.deactivate();
        };
    }, [subscribeDestination]);

    /**
     * Send a message to the backend via STOMP.
     * destination: e.g., '/app/ambulance/location'
     */
    const sendMessage = useCallback((destination, body) => {
        if (clientRef.current?.connected) {
            clientRef.current.publish({
                destination,
                body: JSON.stringify(body),
            });
        }
    }, []);

    return { connected, lastMessage, sendMessage, error };
}
