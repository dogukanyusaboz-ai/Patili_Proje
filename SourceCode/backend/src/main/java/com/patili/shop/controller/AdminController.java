package com.patili.shop.controller;

import com.patili.shop.dto.*;
import com.patili.shop.service.ProductService;
import com.patili.shop.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/** Tum /api/admin/** istekleri SecurityConfig'te sadece ADMIN rolune acik. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProductService productService;
    private final QuestionService questionService;

    public AdminController(ProductService productService, QuestionService questionService) {
        this.productService = productService;
        this.questionService = questionService;
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse addProduct(@Valid @RequestBody ProductRequest req) {
        return productService.create(req);
    }

    @PatchMapping("/products/{id}/stock")
    public ProductResponse updateStock(@PathVariable Long id, @Valid @RequestBody StockUpdateRequest req) {
        return productService.updateStock(id, req.stock());
    }

    @PostMapping(value = "/products/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProductResponse uploadImage(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        return productService.updateImage(id, file);
    }

    @GetMapping("/questions")
    public List<QuestionResponse> allQuestions() {
        return questionService.findAll();
    }

    @PutMapping("/questions/{id}/answer")
    public QuestionResponse answer(@PathVariable Long id, @Valid @RequestBody AnswerRequest req) {
        return questionService.answer(id, req.answer());
    }
}
