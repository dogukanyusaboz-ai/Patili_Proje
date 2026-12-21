package com.patili.shop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record QuestionRequest(
        @NotBlank(message = "Soru boş olamaz") @Size(max = 500, message = "Soru en fazla 500 karakter olabilir") String text) {
}
