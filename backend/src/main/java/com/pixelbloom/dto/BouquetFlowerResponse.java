package com.pixelbloom.dto;

import java.math.BigDecimal;

public record BouquetFlowerResponse(
        Long id,
        Long flowerId,
        String flowerName,
        String flowerType,
        String color,
        String meaning,
        String description,
        BigDecimal unitPrice,
        Integer quantity,
        Double positionX,
        Double positionY,
        Double rotation
) {}
