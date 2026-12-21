package com.patili.shop.dto;

import com.patili.shop.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record OrderRequest(
        @NotEmpty(message = "Sepet boş") List<@Valid OrderItemRequest> items,
        @NotBlank(message = "Teslim alacak kişinin adı zorunlu") String shippingName,
        @NotBlank(message = "Telefon zorunlu")
        @Pattern(regexp = "^(\\+?90|0)?5\\d{9}$", message = "Telefon numarası geçerli değil (örn. 0555 123 45 67)") String phone,
        @NotBlank(message = "İl zorunlu") String city,
        @NotBlank(message = "İlçe zorunlu") String district,
        @NotBlank(message = "Adres zorunlu") @Size(min = 10, max = 300, message = "Adres 10-300 karakter olmalı") String address,
        @NotNull(message = "Ödeme yöntemi seçilmeli") PaymentMethod paymentMethod,
        @Valid CardRequest card) {
}
