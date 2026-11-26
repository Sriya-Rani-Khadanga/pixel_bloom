package com.pixelbloom.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bouquets")
public class Bouquet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "wrapping_style", nullable = false, length = 40)
    private String wrappingStyle;

    @Column(name = "ribbon_color", nullable = false, length = 40)
    private String ribbonColor;

    @Column(name = "include_leaves", nullable = false)
    private Boolean includeLeaves = true;

    @Column(name = "include_sparkles", nullable = false)
    private Boolean includeSparkles = true;

    @Column(name = "total_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice = BigDecimal.ZERO;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "bouquet", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<BouquetFlower> flowers = new ArrayList<>();

    public Bouquet() {}

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public void replaceFlowers(List<BouquetFlower> newFlowers) {
        this.flowers.clear();
        if (newFlowers != null) {
            for (BouquetFlower bf : newFlowers) {
                bf.setBouquet(this);
                this.flowers.add(bf);
            }
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getWrappingStyle() { return wrappingStyle; }
    public void setWrappingStyle(String wrappingStyle) { this.wrappingStyle = wrappingStyle; }

    public String getRibbonColor() { return ribbonColor; }
    public void setRibbonColor(String ribbonColor) { this.ribbonColor = ribbonColor; }

    public Boolean getIncludeLeaves() { return includeLeaves; }
    public void setIncludeLeaves(Boolean includeLeaves) { this.includeLeaves = includeLeaves; }

    public Boolean getIncludeSparkles() { return includeSparkles; }
    public void setIncludeSparkles(Boolean includeSparkles) { this.includeSparkles = includeSparkles; }

    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public List<BouquetFlower> getFlowers() { return flowers; }
    public void setFlowers(List<BouquetFlower> flowers) { this.flowers = flowers; }
}
