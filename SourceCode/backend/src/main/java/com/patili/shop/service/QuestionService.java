package com.patili.shop.service;

import com.patili.shop.dto.QuestionResponse;
import com.patili.shop.entity.Product;
import com.patili.shop.entity.Question;
import com.patili.shop.entity.User;
import com.patili.shop.exception.ResourceNotFoundException;
import com.patili.shop.repository.ProductRepository;
import com.patili.shop.repository.QuestionRepository;
import com.patili.shop.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public QuestionService(QuestionRepository questionRepository, ProductRepository productRepository,
                           UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> findByProduct(Long productId) {
        return questionRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(QuestionResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> findAll() {
        return questionRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(QuestionResponse::from).toList();
    }

    public QuestionResponse ask(Long productId, String email, String text) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı"));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı"));
        Question q = new Question();
        q.setProduct(product);
        q.setUser(user);
        q.setText(text.trim());
        return QuestionResponse.from(questionRepository.save(q));
    }

    public QuestionResponse answer(Long questionId, String answer) {
        Question q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Soru bulunamadı"));
        q.setAnswer(answer.trim());
        q.setAnsweredAt(LocalDateTime.now());
        return QuestionResponse.from(q);
    }
}
