package com.pixelbloom.repository;

import com.pixelbloom.model.GreetingCard;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GreetingCardRepository extends JpaRepository<GreetingCard, Long> {
}
