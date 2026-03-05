// src/main/java/com/uyir/emergency/config/WebSocketConfig.java
package com.uyir.emergency.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocketMessageBroker          // ← switches to STOMP broker mode
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    /**
     * Register STOMP endpoint the client connects to.
     * SockJS fallback ensures compatibility with older browsers.
     */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")  // lock to frontend URL in prod
                .withSockJS();                  // enables SockJS fallback
    }

    /**
     * Configure the message broker.
     * /topic  → broadcast (1 message → many subscribers)
     * /queue  → point-to-point (1 message → 1 user)
     * /app    → prefix for @MessageMapping controller methods
     */
    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic", "/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");       // for user-specific channels
    }
}
