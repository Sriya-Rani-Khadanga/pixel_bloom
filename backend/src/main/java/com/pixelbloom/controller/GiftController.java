package com.pixelbloom.controller;

import com.pixelbloom.dto.GiftCreateRequest;
import com.pixelbloom.dto.GiftResponse;
import com.pixelbloom.service.GiftService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/gifts")
public class GiftController {

    private final GiftService giftService;

    public GiftController(GiftService giftService) {
        this.giftService = giftService;
    }

    @PostMapping
    public ResponseEntity<GiftResponse> createGift(@Valid @RequestBody GiftCreateRequest request) {
        GiftResponse created = giftService.createGift(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{giftCode}")
    public ResponseEntity<GiftResponse> getGiftByCode(@PathVariable String giftCode) {
        return ResponseEntity.ok(giftService.getGiftByCode(giftCode));
    }
}
