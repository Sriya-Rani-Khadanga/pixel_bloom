package com.pixelbloom.service;

import com.pixelbloom.dto.GreetingCardRequest;
import com.pixelbloom.dto.GreetingCardResponse;
import com.pixelbloom.exception.ConflictException;
import com.pixelbloom.exception.ResourceNotFoundException;
import com.pixelbloom.mapper.PixelBloomMapper;
import com.pixelbloom.model.GreetingCard;
import com.pixelbloom.repository.GiftRepository;
import com.pixelbloom.repository.GreetingCardRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class GreetingCardService {

    private final GreetingCardRepository greetingCardRepository;
    private final GiftRepository giftRepository;
    private final PixelBloomMapper mapper;

    public GreetingCardService(
            GreetingCardRepository greetingCardRepository,
            GiftRepository giftRepository,
            PixelBloomMapper mapper
    ) {
        this.greetingCardRepository = greetingCardRepository;
        this.giftRepository = giftRepository;
        this.mapper = mapper;
    }

    public GreetingCardResponse createCard(GreetingCardRequest request) {
        GreetingCard card = createCardEntity(request);
        return mapper.toGreetingCardResponse(card);
    }

    @Transactional(readOnly = true)
    public GreetingCardResponse getCard(Long id) {
        GreetingCard card = findCardOrThrow(id);
        return mapper.toGreetingCardResponse(card);
    }

    public GreetingCardResponse updateCard(Long id, GreetingCardRequest request) {
        GreetingCard card = findCardOrThrow(id);
        if (giftRepository.existsByGreetingCardId(id)) {
            throw new ConflictException("Cannot modify a greeting card that is already attached to a sent gift");
        }
        applyRequest(card, request);
        GreetingCard saved = greetingCardRepository.save(card);
        return mapper.toGreetingCardResponse(saved);
    }

    public GreetingCard findCardOrThrow(Long id) {
        return greetingCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Greeting card not found with id: " + id));
    }

    public GreetingCard createCardEntity(GreetingCardRequest request) {
        GreetingCard card = new GreetingCard();
        applyRequest(card, request);
        return greetingCardRepository.save(card);
    }

    private void applyRequest(GreetingCard card, GreetingCardRequest request) {
        card.setRecipientName(request.recipientName().trim());
        card.setSenderName(request.senderName().trim());
        card.setMessage(request.message().trim());
        card.setTemplate(request.template());
        card.setBackgroundColor(request.backgroundColor().trim());
        card.setBorderStyle(hasText(request.borderStyle()) ? request.borderStyle().trim() : "PIXEL_LACE");
        card.setFontStyle(hasText(request.fontStyle()) ? request.fontStyle().trim() : "COZY_SANS");
        card.setDecorations(request.decorations() != null ? request.decorations().trim() : "HEARTS,SPARKLES");
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
