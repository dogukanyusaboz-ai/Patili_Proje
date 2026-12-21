package com.patili.shop.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank(message = "Ürün adı zorunlu") String name,
        String description,
        @NotNull(message = "Fiyat zorunlu") @DecimalMin(value = "0.01", message = "Fiyat 0'dan büyük olmalı") BigDecimal price,
        @Min(value = 0, message = "Stok negatif olamaz") int stock,
        String imageUrl,
        String category) {
}
