package com.patili.shop.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter @Setter @NoArgsConstructor
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private User user;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total = BigDecimal.ZERO;

    // Teslimat bilgileri (eski siparişlerde boş olabilir, bu yüzden nullable)
    private String shippingName;
    private String phone;
    private String city;
    private String district;

    @Column(length = 300)
    private String address;

    // Ödeme bilgisi: kart numarası ve CVV ASLA saklanmaz, sadece son 4 hane
    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;
    private String cardLast4;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
}
