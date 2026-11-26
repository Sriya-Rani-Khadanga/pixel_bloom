package com.pixelbloom.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record GreetingCardRequest(
        @NotBlank(message = "Recipient name is required")
        @Size(max = 80, message = "Recipient name must be at most 80 characters")
        String recipientName,

        @NotBlank(message = "Sender name is required")
        @Size(max = 80, message = "Sender name must be at most 80 characters")
        String senderName,

        @NotBlank(message = "Message is required")
        @Size(max = 500, message = "Message must be at most 500 characters")
        String message,

        @NotBlank(message = "Template is required")
        @Pattern(
                regexp = "SWEET_AND_SIMPLE|BIRTHDAY_BLOOMS|JUST_BECAUSE|THANK_YOU|FRIENDSHIP_GARDEN|SPECIAL_SURPRISE",
                message = "Invalid greeting card template"
        )
        String template,

        @NotBlank(message = "Background color is required")
        @Size(max = 30, message = "Background color must be at most 30 characters")
        String backgroundColor,

        @Size(max = 30, message = "Border style must be at most 30 characters")
        String borderStyle,

        @Size(max = 30, message = "Font style must be at most 30 characters")
        String fontStyle,

        @Size(max = 120, message = "Decorations must be at most 120 characters")
        String decorations
) {}
