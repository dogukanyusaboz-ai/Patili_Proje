package com.patili.shop.controller;

import com.patili.shop.dto.ProductResponse;
import com.patili.shop.dto.QuestionRequest;
import com.patili.shop.dto.QuestionResponse;
import com.patili.shop.service.ProductService;
import com.patili.shop.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final QuestionService questionService;

    public ProductController(ProductService productService, QuestionService questionService) {
        this.productService = productService;
        this.questionService = questionService;
    }

    @GetMapping
    public List<ProductResponse> list() {
        return productService.findAll();
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.findById(id);
    }

    @GetMapping("/{id}/questions")
    public List<QuestionResponse> questions(@PathVariable Long id) {
        return questionService.findByProduct(id);
    }

    @PostMapping("/{id}/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionResponse ask(@PathVariable Long id, @Valid @RequestBody QuestionRequest req,
                                Authentication auth) {
        return questionService.ask(id, auth.getName(), req.text());
    }
}
