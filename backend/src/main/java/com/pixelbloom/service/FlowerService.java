package com.pixelbloom.service;

import com.pixelbloom.dto.FlowerDto;
import com.pixelbloom.exception.ResourceNotFoundException;
import com.pixelbloom.mapper.PixelBloomMapper;
import com.pixelbloom.model.Flower;
import com.pixelbloom.repository.FlowerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class FlowerService {

    private final FlowerRepository flowerRepository;
    private final PixelBloomMapper mapper;

    public FlowerService(FlowerRepository flowerRepository, PixelBloomMapper mapper) {
        this.flowerRepository = flowerRepository;
        this.mapper = mapper;
    }

    public List<FlowerDto> getAllFlowers(String search) {
        List<Flower> flowers;
        if (search != null && !search.isBlank()) {
            String query = search.trim();
            flowers = flowerRepository
                    .findByNameContainingIgnoreCaseOrColorContainingIgnoreCaseOrderByIdAsc(query, query)
                    .stream()
                    .filter(Flower::getAvailable)
                    .toList();
        } else {
            flowers = flowerRepository.findByAvailableTrueOrderByIdAsc();
        }
        return flowers.stream().map(mapper::toFlowerDto).toList();
    }

    public FlowerDto getFlowerById(Long id) {
        Flower flower = flowerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Flower not found with id: " + id));
        return mapper.toFlowerDto(flower);
    }
}
