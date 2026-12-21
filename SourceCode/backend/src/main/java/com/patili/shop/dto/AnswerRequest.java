package com.patili.shop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnswerRequest(
        @NotBlank(message = "Cevap boş olamaz") @Size(max = 1000, message = "Cevap en fazla 1000 karakter olabilir") String answer) {
}
