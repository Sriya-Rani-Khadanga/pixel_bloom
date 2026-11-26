package com.pixelbloom.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "gifts", indexes = {
        @Index(name = "idx_gifts_unique_code", columnList = "unique_gift_code", unique = true)
})
public class Gift {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "unique_gift_code", nullable = false, unique = true, length = 32)
    private String uniqueGiftCode;

    @OneToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "bouquet_id", nullable = false, unique = true)
    private Bouquet bouquet;

    @OneToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "greeting_card_id", nullable = false, unique = true)
    private GreetingCard greetingCard;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Gift() {}

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUniqueGiftCode() { return uniqueGiftCode; }
    public void setUniqueGiftCode(String uniqueGiftCode) { this.uniqueGiftCode = uniqueGiftCode; }

    public Bouquet getBouquet() { return bouquet; }
    public void setBouquet(Bouquet bouquet) { this.bouquet = bouquet; }

    public GreetingCard getGreetingCard() { return greetingCard; }
    public void setGreetingCard(GreetingCard greetingCard) { this.greetingCard = greetingCard; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
