package com.patili.shop.dto;

import com.patili.shop.entity.OrderItem;

import java.math.BigDecimal;

public record OrderItemResponse(Long productId, String productName, int quantity, BigDecimal unitPrice) {

    public static OrderItemResponse from(OrderItem i) {
        return new OrderItemResponse(i.getProduct().getId(), i.getProductName(), i.getQuantity(), i.getUnitPrice());
    }
}
