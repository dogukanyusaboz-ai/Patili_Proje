package com.patili.shop.dto;

import com.patili.shop.entity.Question;

import java.time.LocalDateTime;

public record QuestionResponse(Long id, Long productId, String productName, String userName,
                               String text, String answer, LocalDateTime createdAt, LocalDateTime answeredAt) {

    public static QuestionResponse from(Question q) {
        return new QuestionResponse(q.getId(), q.getProduct().getId(), q.getProduct().getName(),
                q.getUser().getFullName(), q.getText(), q.getAnswer(), q.getCreatedAt(), q.getAnsweredAt());
    }
}
