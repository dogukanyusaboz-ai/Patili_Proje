package com.patili.shop.service;

import com.patili.shop.dto.OrderItemRequest;
import com.patili.shop.dto.OrderRequest;
import com.patili.shop.dto.OrderResponse;
import com.patili.shop.entity.Order;
import com.patili.shop.entity.OrderItem;
import com.patili.shop.entity.PaymentMethod;
import com.patili.shop.entity.Product;
import com.patili.shop.entity.User;
import com.patili.shop.exception.BadRequestException;
import com.patili.shop.exception.ResourceNotFoundException;
import com.patili.shop.repository.OrderRepository;
import com.patili.shop.repository.ProductRepository;
import com.patili.shop.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PaymentService paymentService;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                        UserRepository userRepository, PaymentService paymentService) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.paymentService = paymentService;
    }

    /** Siparisi olusturur ve stoktan duser. Hata olursa transaction geri alinir. */
    public OrderResponse create(String email, OrderRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı"));

        Order order = new Order();
        order.setUser(user);
        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequest line : req.items()) {
            Product product = productRepository.findById(line.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı"));
            if (product.getStock() < line.quantity()) {
                throw new BadRequestException(product.getName() + " için yeterli stok yok (kalan: " + product.getStock() + ")");
            }
            product.setStock(product.getStock() - line.quantity());

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setQuantity(line.quantity());
            item.setUnitPrice(product.getPrice());
            order.getItems().add(item);

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(line.quantity())));
        }
        order.setTotal(total);

        // Teslimat bilgileri
        order.setShippingName(req.shippingName().trim());
        order.setPhone(req.phone());
        order.setCity(req.city().trim());
        order.setDistrict(req.district().trim());
        order.setAddress(req.address().trim());

        // Ödeme: kartla ödemede hata olursa (reddedilen kart vb.) bu işlem geri alınır, stok de düşmez
        order.setPaymentMethod(req.paymentMethod());
        if (req.paymentMethod() == PaymentMethod.CARD) {
            if (req.card() == null) {
                throw new BadRequestException("Kart bilgileri zorunlu");
            }
            order.setCardLast4(paymentService.charge(req.card(), total));
        }
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> findMine(String email) {
        return orderRepository.findByUserEmailOrderByCreatedAtDesc(email).stream()
                .map(OrderResponse::from).toList();
    }
}
