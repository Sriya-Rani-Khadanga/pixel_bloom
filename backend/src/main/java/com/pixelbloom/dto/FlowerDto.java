package com.pixelbloom.dto;

import java.math.BigDecimal;

public record FlowerDto(
        Long id,
        String name,
        String description,
        String meaning,
        String flowerType,
        String color,
        BigDecimal price,
        Boolean available
) {}
