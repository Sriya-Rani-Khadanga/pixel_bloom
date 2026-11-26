package com.pixelbloom.repository;

import com.pixelbloom.model.Flower;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FlowerRepository extends JpaRepository<Flower, Long> {
    List<Flower> findByAvailableTrueOrderByIdAsc();
    List<Flower> findByNameContainingIgnoreCaseOrColorContainingIgnoreCaseOrderByIdAsc(String name, String color);
}
