package com.patili.shop.dto;

import com.patili.shop.entity.Order;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(Long id, LocalDateTime createdAt, BigDecimal total, List<OrderItemResponse> items,
                            String shippingName, String phone, String city, String district, String address,
                            String paymentMethod, String cardLast4) {

    public static OrderResponse from(Order o) {
        return new OrderResponse(o.getId(), o.getCreatedAt(), o.getTotal(),
                o.getItems().stream().map(OrderItemResponse::from).toList(),
                o.getShippingName(), o.getPhone(), o.getCity(), o.getDistrict(), o.getAddress(),
                o.getPaymentMethod() == null ? null : o.getPaymentMethod().name(), o.getCardLast4());
    }
}
