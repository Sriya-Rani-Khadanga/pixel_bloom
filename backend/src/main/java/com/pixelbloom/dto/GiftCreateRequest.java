package com.pixelbloom.dto;

import jakarta.validation.Valid;

public record GiftCreateRequest(
        Long bouquetId,
        Long greetingCardId,
        @Valid BouquetRequest bouquet,
        @Valid GreetingCardRequest greetingCard
) {}
