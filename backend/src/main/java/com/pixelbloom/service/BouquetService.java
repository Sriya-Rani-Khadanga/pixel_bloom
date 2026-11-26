package com.pixelbloom.service;

import com.pixelbloom.dto.BouquetFlowerRequest;
import com.pixelbloom.dto.BouquetRequest;
import com.pixelbloom.dto.BouquetResponse;
import com.pixelbloom.exception.BadRequestException;
import com.pixelbloom.exception.ConflictException;
import com.pixelbloom.exception.ResourceNotFoundException;
import com.pixelbloom.mapper.PixelBloomMapper;
import com.pixelbloom.model.Bouquet;
import com.pixelbloom.model.BouquetFlower;
import com.pixelbloom.model.Flower;
import com.pixelbloom.repository.BouquetRepository;
import com.pixelbloom.repository.FlowerRepository;
import com.pixelbloom.repository.GiftRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class BouquetService {

    private final BouquetRepository bouquetRepository;
    private final FlowerRepository flowerRepository;
    private final GiftRepository giftRepository;
    private final PixelBloomMapper mapper;

    public BouquetService(
            BouquetRepository bouquetRepository,
            FlowerRepository flowerRepository,
            GiftRepository giftRepository,
            PixelBloomMapper mapper
    ) {
        this.bouquetRepository = bouquetRepository;
        this.flowerRepository = flowerRepository;
        this.giftRepository = giftRepository;
        this.mapper = mapper;
    }

    public BouquetResponse createBouquet(BouquetRequest request) {
        Bouquet bouquet = new Bouquet();
        applyRequestToBouquet(bouquet, request);
        Bouquet saved = bouquetRepository.save(bouquet);
        return mapper.toBouquetResponse(saved);
    }

    @Transactional(readOnly = true)
    public BouquetResponse getBouquet(Long id) {
        Bouquet bouquet = findBouquetOrThrow(id);
        return mapper.toBouquetResponse(bouquet);
    }

    public BouquetResponse updateBouquet(Long id, BouquetRequest request) {
        Bouquet bouquet = findBouquetOrThrow(id);
        if (giftRepository.existsByBouquetId(id)) {
            throw new ConflictException("Cannot modify a bouquet that is already attached to a sent gift");
        }
        applyRequestToBouquet(bouquet, request);
        Bouquet saved = bouquetRepository.save(bouquet);
        return mapper.toBouquetResponse(saved);
    }

    public void deleteBouquet(Long id) {
        Bouquet bouquet = findBouquetOrThrow(id);
        if (giftRepository.existsByBouquetId(id)) {
            throw new ConflictException("Cannot delete a bouquet that is already attached to a sent gift");
        }
        bouquetRepository.delete(bouquet);
    }

    public Bouquet findBouquetOrThrow(Long id) {
        return bouquetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bouquet not found with id: " + id));
    }

    public Bouquet createBouquetEntity(BouquetRequest request) {
        Bouquet bouquet = new Bouquet();
        applyRequestToBouquet(bouquet, request);
        return bouquetRepository.save(bouquet);
    }

    private void applyRequestToBouquet(Bouquet bouquet, BouquetRequest request) {
        bouquet.setName(request.name().trim());
        bouquet.setWrappingStyle(request.wrappingStyle());
        bouquet.setRibbonColor(request.ribbonColor());
        bouquet.setIncludeLeaves(request.includeLeaves() == null || request.includeLeaves());
        bouquet.setIncludeSparkles(request.includeSparkles() == null || request.includeSparkles());

        List<BouquetFlower> placements = new ArrayList<>();
        BigDecimal totalPrice = BigDecimal.ZERO;

        for (BouquetFlowerRequest item : request.flowers()) {
            Flower flower = flowerRepository.findById(item.flowerId())
                    .orElseThrow(() -> new BadRequestException("Invalid flower ID: " + item.flowerId()));

            if (!Boolean.TRUE.equals(flower.getAvailable())) {
                throw new BadRequestException("Flower is currently unavailable: " + flower.getName());
            }

            BouquetFlower bf = new BouquetFlower();
            bf.setFlower(flower);
            bf.setQuantity(item.quantity());
            bf.setPositionX(item.positionX());
            bf.setPositionY(item.positionY());
            bf.setRotation(item.rotation() != null ? item.rotation() : 0.0);
            placements.add(bf);

            BigDecimal lineTotal = flower.getPrice().multiply(BigDecimal.valueOf(item.quantity()));
            totalPrice = totalPrice.add(lineTotal);
        }

        bouquet.replaceFlowers(placements);
        bouquet.setTotalPrice(totalPrice);
    }
}
