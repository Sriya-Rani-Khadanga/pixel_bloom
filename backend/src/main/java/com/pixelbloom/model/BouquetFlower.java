package com.pixelbloom.model;

import jakarta.persistence.*;

@Entity
@Table(name = "bouquet_flowers")
public class BouquetFlower {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bouquet_id", nullable = false)
    private Bouquet bouquet;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "flower_id", nullable = false)
    private Flower flower;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "position_x", nullable = false)
    private Double positionX;

    @Column(name = "position_y", nullable = false)
    private Double positionY;

    @Column(nullable = false)
    private Double rotation = 0.0;

    public BouquetFlower() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Bouquet getBouquet() { return bouquet; }
    public void setBouquet(Bouquet bouquet) { this.bouquet = bouquet; }

    public Flower getFlower() { return flower; }
    public void setFlower(Flower flower) { this.flower = flower; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Double getPositionX() { return positionX; }
    public void setPositionX(Double positionX) { this.positionX = positionX; }

    public Double getPositionY() { return positionY; }
    public void setPositionY(Double positionY) { this.positionY = positionY; }

    public Double getRotation() { return rotation; }
    public void setRotation(Double rotation) { this.rotation = rotation; }
}
