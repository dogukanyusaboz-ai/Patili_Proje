package com.patili.shop.repository;

import com.patili.shop.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByProductIdOrderByCreatedAtDesc(Long productId);
    List<Question> findAllByOrderByCreatedAtDesc();
}
