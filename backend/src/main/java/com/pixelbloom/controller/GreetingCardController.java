package com.pixelbloom.controller;

import com.pixelbloom.dto.GreetingCardRequest;
import com.pixelbloom.dto.GreetingCardResponse;
import com.pixelbloom.service.GreetingCardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cards")
public class GreetingCardController {

    private final GreetingCardService greetingCardService;

    public GreetingCardController(GreetingCardService greetingCardService) {
        this.greetingCardService = greetingCardService;
    }

    @PostMapping
    public ResponseEntity<GreetingCardResponse> createCard(@Valid @RequestBody GreetingCardRequest request) {
        GreetingCardResponse created = greetingCardService.createCard(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}")
    public ResponseEntity<GreetingCardResponse> getCard(@PathVariable Long id) {
        return ResponseEntity.ok(greetingCardService.getCard(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GreetingCardResponse> updateCard(
            @PathVariable Long id,
            @Valid @RequestBody GreetingCardRequest request
    ) {
        return ResponseEntity.ok(greetingCardService.updateCard(id, request));
    }
}
