package com.patili.shop.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Kart bilgileri sadece ödeme anında kullanılır, veritabanına yazılmaz. */
public record CardRequest(
        @NotBlank(message = "Kart numarası zorunlu") String cardNumber,
        @NotBlank(message = "Kart üzerindeki isim zorunlu") String cardHolder,
        @Min(value = 1, message = "Son kullanma ayı 1-12 olmalı") @Max(value = 12, message = "Son kullanma ayı 1-12 olmalı") int expiryMonth,
        @Min(value = 2000, message = "Son kullanma yılı geçerli değil") @Max(value = 2100, message = "Son kullanma yılı geçerli değil") int expiryYear,
        @NotBlank(message = "CVV zorunlu") @Pattern(regexp = "^\\d{3,4}$", message = "CVV 3 veya 4 haneli olmalı") String cvv) {

    /** Yanlışlıkla loglanırsa kart bilgisi görünmesin. */
    @Override
    public String toString() {
        return "CardRequest[****]";
    }
}
