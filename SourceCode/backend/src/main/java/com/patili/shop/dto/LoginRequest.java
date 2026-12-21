package com.patili.shop.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "E-posta zorunlu") String email,
        @NotBlank(message = "Şifre zorunlu") String password) {
}
