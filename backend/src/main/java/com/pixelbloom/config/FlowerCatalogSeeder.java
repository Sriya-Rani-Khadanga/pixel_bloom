package com.pixelbloom.config;

import com.pixelbloom.model.Flower;
import com.pixelbloom.repository.FlowerRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class FlowerCatalogSeeder implements ApplicationRunner {

    private final FlowerRepository flowerRepository;

    public FlowerCatalogSeeder(FlowerRepository flowerRepository) {
        this.flowerRepository = flowerRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (flowerRepository.count() > 0) {
            return;
        }

        List<Flower> seeds = List.of(
                createFlower("Rose", "Velvety layered petals in warm crimson pink, hand-trimmed for timeless digital bouquets.", "Love, warmth, and heartfelt affection", "ROSE", "Rose Pink", "5.50"),
                createFlower("Tulip", "Cup-shaped spring blooms with soft coral-pink petals and graceful upright stems.", "Perfect comfort, joy, and new beginnings", "TULIP", "Coral Pink", "4.50"),
                createFlower("Sunflower", "Bright golden rays surrounding a cozy cocoa center that turns toward happier days.", "Adoration, loyalty, and radiant optimism", "SUNFLOWER", "Golden Yellow", "5.00"),
                createFlower("Daisy", "Crisp ivory petals around a sunny center, bringing gentle meadow charm to any bundle.", "Innocence, cheerfulness, and true friendship", "DAISY", "Cream White", "3.50"),
                createFlower("Lily", "Star-shaped pastel blush petals with delicate speckles and an elegant silhouette.", "Devotion, grace, and serene beauty", "LILY", "Blush White", "6.00"),
                createFlower("Cherry Blossom", "Delicate five-petal sakura clusters that capture fleeting spring magic in pixel form.", "Fleeting beauty, kindness, and gentle renewal", "CHERRY_BLOSSOM", "Sakura Pink", "5.25"),
                createFlower("Lavender", "Fragrant violet-tinted pixel sprigs that add height, texture, and calming charm.", "Serenity, calm, and quiet devotion", "LAVENDER", "Lavender", "4.00"),
                createFlower("Bluebell", "Nodding periwinkle bells arranged along a slender curving stem from a fairy woodland.", "Gratitude, humility, and everlasting constancy", "BLUEBELL", "Periwinkle Blue", "4.25")
        );

        flowerRepository.saveAll(seeds);
    }

    private Flower createFlower(
            String name,
            String description,
            String meaning,
            String flowerType,
            String color,
            String price
    ) {
        Flower f = new Flower();
        f.setName(name);
        f.setDescription(description);
        f.setMeaning(meaning);
        f.setFlowerType(flowerType);
        f.setColor(color);
        f.setPrice(new BigDecimal(price));
        f.setAvailable(true);
        return f;
    }
}
