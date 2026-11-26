package com.pixelbloom.controller;

import com.pixelbloom.dto.BouquetRequest;
import com.pixelbloom.dto.BouquetResponse;
import com.pixelbloom.service.BouquetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bouquets")
public class BouquetController {

    private final BouquetService bouquetService;

    public BouquetController(BouquetService bouquetService) {
        this.bouquetService = bouquetService;
    }

    @PostMapping
    public ResponseEntity<BouquetResponse> createBouquet(@Valid @RequestBody BouquetRequest request) {
        BouquetResponse created = bouquetService.createBouquet(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BouquetResponse> getBouquet(@PathVariable Long id) {
        return ResponseEntity.ok(bouquetService.getBouquet(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BouquetResponse> updateBouquet(
            @PathVariable Long id,
            @Valid @RequestBody BouquetRequest request
    ) {
        return ResponseEntity.ok(bouquetService.updateBouquet(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBouquet(@PathVariable Long id) {
        bouquetService.deleteBouquet(id);
        return ResponseEntity.noContent().build();
    }
}
