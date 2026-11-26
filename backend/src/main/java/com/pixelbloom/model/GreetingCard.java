package com.pixelbloom.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "greeting_cards")
public class GreetingCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "recipient_name", nullable = false, length = 80)
    private String recipientName;

    @Column(name = "sender_name", nullable = false, length = 80)
    private String senderName;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(nullable = false, length = 50)
    private String template;

    @Column(name = "background_color", nullable = false, length = 30)
    private String backgroundColor;

    @Column(name = "border_style", length = 30)
    private String borderStyle = "PIXEL_LACE";

    @Column(name = "font_style", length = 30)
    private String fontStyle = "COZY_SANS";

    @Column(length = 120)
    private String decorations = "HEARTS,SPARKLES";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public GreetingCard() {}

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }

    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getTemplate() { return template; }
    public void setTemplate(String template) { this.template = template; }

    public String getBackgroundColor() { return backgroundColor; }
    public void setBackgroundColor(String backgroundColor) { this.backgroundColor = backgroundColor; }

    public String getBorderStyle() { return borderStyle; }
    public void setBorderStyle(String borderStyle) { this.borderStyle = borderStyle; }

    public String getFontStyle() { return fontStyle; }
    public void setFontStyle(String fontStyle) { this.fontStyle = fontStyle; }

    public String getDecorations() { return decorations; }
    public void setDecorations(String decorations) { this.decorations = decorations; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
