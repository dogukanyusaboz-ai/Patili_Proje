package com.patili.shop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Ad soyad zorunlu") String fullName,
        @NotBlank(message = "E-posta zorunlu") @Email(message = "E-posta geçerli değil") String email,
        @NotBlank(message = "Şifre zorunlu") @Size(min = 6, message = "Şifre en az 6 karakter olmalı") String password) {
}
