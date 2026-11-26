package com.pixelbloom.service;

import com.pixelbloom.dto.GiftCreateRequest;
import com.pixelbloom.dto.GiftResponse;
import com.pixelbloom.exception.BadRequestException;
import com.pixelbloom.exception.ConflictException;
import com.pixelbloom.exception.ResourceNotFoundException;
import com.pixelbloom.mapper.PixelBloomMapper;
import com.pixelbloom.model.Bouquet;
import com.pixelbloom.model.Gift;
import com.pixelbloom.model.GreetingCard;
import com.pixelbloom.repository.GiftRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Base64;

@Service
@Transactional
public class GiftService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();

    private final GiftRepository giftRepository;
    private final BouquetService bouquetService;
    private final GreetingCardService greetingCardService;
    private final PixelBloomMapper mapper;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    public GiftService(
            GiftRepository giftRepository,
            BouquetService bouquetService,
            GreetingCardService greetingCardService,
            PixelBloomMapper mapper
    ) {
        this.giftRepository = giftRepository;
        this.bouquetService = bouquetService;
        this.greetingCardService = greetingCardService;
        this.mapper = mapper;
    }

    public GiftResponse createGift(GiftCreateRequest request) {
        Bouquet bouquet = resolveBouquet(request);
        GreetingCard card = resolveGreetingCard(request);

        Gift gift = new Gift();
        gift.setBouquet(bouquet);
        gift.setGreetingCard(card);
        gift.setUniqueGiftCode(generateUniqueGiftCode());

        Gift saved = giftRepository.save(gift);
        return mapper.toGiftResponse(saved, baseUrl);
    }

    @Transactional(readOnly = true)
    public GiftResponse getGiftByCode(String giftCode) {
        if (giftCode == null || giftCode.isBlank()) {
            throw new BadRequestException("Gift code is required");
        }
        Gift gift = giftRepository.findByUniqueGiftCode(giftCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("No PixelBloom gift found for code: " + giftCode));
        return mapper.toGiftResponse(gift, baseUrl);
    }

    private Bouquet resolveBouquet(GiftCreateRequest request) {
        if (request.bouquetId() != null) {
            if (giftRepository.existsByBouquetId(request.bouquetId())) {
                throw new ConflictException("Bouquet is already part of another gift");
            }
            return bouquetService.findBouquetOrThrow(request.bouquetId());
        }
        if (request.bouquet() != null) {
            return bouquetService.createBouquetEntity(request.bouquet());
        }
        throw new BadRequestException("Either bouquetId or bouquet details must be provided");
    }

    private GreetingCard resolveGreetingCard(GiftCreateRequest request) {
        if (request.greetingCardId() != null) {
            if (giftRepository.existsByGreetingCardId(request.greetingCardId())) {
                throw new ConflictException("Greeting card is already part of another gift");
            }
            return greetingCardService.findCardOrThrow(request.greetingCardId());
        }
        if (request.greetingCard() != null) {
            return greetingCardService.createCardEntity(request.greetingCard());
        }
        throw new BadRequestException("Either greetingCardId or greetingCard details must be provided");
    }

    private String generateUniqueGiftCode() {
        for (int attempt = 0; attempt < 10; attempt++) {
            byte[] bytes = new byte[12];
            SECURE_RANDOM.nextBytes(bytes);
            String candidate = URL_ENCODER.encodeToString(bytes);
            if (!giftRepository.existsByUniqueGiftCode(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Failed to generate a unique gift code");
    }
}
