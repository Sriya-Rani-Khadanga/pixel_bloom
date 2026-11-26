package com.pixelbloom.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record BouquetRequest(
        @NotBlank(message = "Bouquet name is required")
        @Size(max = 120, message = "Bouquet name must be at most 120 characters")
        String name,

        @NotBlank(message = "Wrapping style is required")
        @Pattern(
                regexp = "KRAFT|PASTEL_PINK|LAVENDER|CREAM|FLORAL",
                message = "Wrapping style must be one of KRAFT, PASTEL_PINK, LAVENDER, CREAM, FLORAL"
        )
        String wrappingStyle,

        @NotBlank(message = "Ribbon color is required")
        @Pattern(
                regexp = "PINK|RED|LAVENDER|SAGE_GREEN|GOLD",
                message = "Ribbon color must be one of PINK, RED, LAVENDER, SAGE_GREEN, GOLD"
        )
        String ribbonColor,

        Boolean includeLeaves,
        Boolean includeSparkles,

        @NotEmpty(message = "Bouquet must contain at least one flower")
        @Size(max = 40, message = "Bouquet cannot contain more than 40 flower placements")
        List<@Valid BouquetFlowerRequest> flowers
) {}
