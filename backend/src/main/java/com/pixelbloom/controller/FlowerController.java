package com.pixelbloom.controller;

import com.pixelbloom.dto.FlowerDto;
import com.pixelbloom.service.FlowerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/flowers")
public class FlowerController {

    private final FlowerService flowerService;

    public FlowerController(FlowerService flowerService) {
        this.flowerService = flowerService;
    }

    @GetMapping
    public ResponseEntity<List<FlowerDto>> getAllFlowers(
            @RequestParam(name = "search", required = false) String search
    ) {
        return ResponseEntity.ok(flowerService.getAllFlowers(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FlowerDto> getFlowerById(@PathVariable Long id) {
        return ResponseEntity.ok(flowerService.getFlowerById(id));
    }
}
