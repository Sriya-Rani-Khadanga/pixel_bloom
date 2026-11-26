package com.pixelbloom;

import com.pixelbloom.dto.GiftCreateRequest;
import com.pixelbloom.exception.ConflictException;
import com.pixelbloom.exception.ResourceNotFoundException;
import com.pixelbloom.mapper.PixelBloomMapper;
import com.pixelbloom.repository.GiftRepository;
import com.pixelbloom.service.BouquetService;
import com.pixelbloom.service.GiftService;
import com.pixelbloom.service.GreetingCardService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GiftServiceUnitTest {

    @Mock
    private GiftRepository giftRepository;

    @Mock
    private BouquetService bouquetService;

    @Mock
    private GreetingCardService greetingCardService;

    @Mock
    private PixelBloomMapper mapper;

    @InjectMocks
    private GiftService giftService;

    @Test
    void shouldThrowConflictIfBouquetAlreadyUsedInGift() {
        when(giftRepository.existsByBouquetId(10L)).thenReturn(true);
        GiftCreateRequest req = new GiftCreateRequest(10L, 20L, null, null);

        assertThrows(ConflictException.class, () -> giftService.createGift(req));
    }

    @Test
    void shouldThrowNotFoundForMissingGiftCode() {
        when(giftRepository.findByUniqueGiftCode("missing")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> giftService.getGiftByCode("missing"));
    }
}
