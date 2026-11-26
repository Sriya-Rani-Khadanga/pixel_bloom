package com.pixelbloom.dto;

import java.time.LocalDateTime;

public record GiftResponse(
        String giftCode,
        String shareableUrl,
        BouquetResponse bouquet,
        GreetingCardResponse greetingCard,
        LocalDateTime createdAt
) {}
