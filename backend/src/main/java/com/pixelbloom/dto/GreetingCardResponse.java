package com.pixelbloom.dto;

import java.time.LocalDateTime;

public record GreetingCardResponse(
        Long id,
        String recipientName,
        String senderName,
        String message,
        String template,
        String backgroundColor,
        String borderStyle,
        String fontStyle,
        String decorations,
        LocalDateTime createdAt
) {}
