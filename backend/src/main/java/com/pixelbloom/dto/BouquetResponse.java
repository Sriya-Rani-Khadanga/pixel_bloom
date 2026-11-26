package com.pixelbloom.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record BouquetResponse(
        Long id,
        String name,
        String wrappingStyle,
        String ribbonColor,
        Boolean includeLeaves,
        Boolean includeSparkles,
        BigDecimal totalPrice,
        LocalDateTime createdAt,
        List<BouquetFlowerResponse> flowers
) {}
