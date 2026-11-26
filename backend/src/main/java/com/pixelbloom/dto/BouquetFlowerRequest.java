package com.pixelbloom.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record BouquetFlowerRequest(
        @NotNull(message = "Flower ID is required")
        Long flowerId,

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        @Max(value = 50, message = "Quantity cannot exceed 50")
        Integer quantity,

        @NotNull(message = "positionX is required")
        @Min(value = 0, message = "positionX must be >= 0")
        @Max(value = 1000, message = "positionX must be <= 1000")
        Double positionX,

        @NotNull(message = "positionY is required")
        @Min(value = 0, message = "positionY must be >= 0")
        @Max(value = 1000, message = "positionY must be <= 1000")
        Double positionY,

        @Min(value = -180, message = "rotation must be >= -180")
        @Max(value = 180, message = "rotation must be <= 180")
        Double rotation
) {}
