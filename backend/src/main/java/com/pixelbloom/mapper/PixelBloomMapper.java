package com.pixelbloom.mapper;

import com.pixelbloom.dto.*;
import com.pixelbloom.model.*;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PixelBloomMapper {

    public FlowerDto toFlowerDto(Flower flower) {
        return new FlowerDto(
                flower.getId(),
                flower.getName(),
                flower.getDescription(),
                flower.getMeaning(),
                flower.getFlowerType(),
                flower.getColor(),
                flower.getPrice(),
                flower.getAvailable()
        );
    }

    public BouquetFlowerResponse toBouquetFlowerResponse(BouquetFlower bf) {
        Flower flower = bf.getFlower();
        return new BouquetFlowerResponse(
                bf.getId(),
                flower.getId(),
                flower.getName(),
                flower.getFlowerType(),
                flower.getColor(),
                flower.getMeaning(),
                flower.getDescription(),
                flower.getPrice(),
                bf.getQuantity(),
                bf.getPositionX(),
                bf.getPositionY(),
                bf.getRotation()
        );
    }

    public BouquetResponse toBouquetResponse(Bouquet bouquet) {
        List<BouquetFlowerResponse> flowerResponses = bouquet.getFlowers().stream()
                .map(this::toBouquetFlowerResponse)
                .toList();

        return new BouquetResponse(
                bouquet.getId(),
                bouquet.getName(),
                bouquet.getWrappingStyle(),
                bouquet.getRibbonColor(),
                bouquet.getIncludeLeaves(),
                bouquet.getIncludeSparkles(),
                bouquet.getTotalPrice(),
                bouquet.getCreatedAt(),
                flowerResponses
        );
    }

    public GreetingCardResponse toGreetingCardResponse(GreetingCard card) {
        return new GreetingCardResponse(
                card.getId(),
                card.getRecipientName(),
                card.getSenderName(),
                card.getMessage(),
                card.getTemplate(),
                card.getBackgroundColor(),
                card.getBorderStyle(),
                card.getFontStyle(),
                card.getDecorations(),
                card.getCreatedAt()
        );
    }

    public GiftResponse toGiftResponse(Gift gift, String baseUrl) {
        String normalizedBase = baseUrl != null && baseUrl.endsWith("/")
                ? baseUrl.substring(0, baseUrl.length() - 1)
                : (baseUrl != null ? baseUrl : "");
        String shareableUrl = normalizedBase + "/gift/" + gift.getUniqueGiftCode();

        return new GiftResponse(
                gift.getUniqueGiftCode(),
                shareableUrl,
                toBouquetResponse(gift.getBouquet()),
                toGreetingCardResponse(gift.getGreetingCard()),
                gift.getCreatedAt()
        );
    }
}
