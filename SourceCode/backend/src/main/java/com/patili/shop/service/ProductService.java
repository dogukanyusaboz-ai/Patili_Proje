package com.patili.shop.service;

import com.patili.shop.dto.ProductRequest;
import com.patili.shop.dto.ProductResponse;
import com.patili.shop.entity.Product;
import com.patili.shop.exception.ResourceNotFoundException;
import com.patili.shop.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final FileStorageService fileStorageService;

    public ProductService(ProductRepository productRepository, FileStorageService fileStorageService) {
        this.productRepository = productRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll() {
        return productRepository.findAllByOrderByIdAsc().stream().map(ProductResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        return ProductResponse.from(getOrThrow(id));
    }

    public ProductResponse create(ProductRequest req) {
        Product p = new Product();
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setPrice(req.price());
        p.setStock(req.stock());
        p.setImageUrl(blankToNull(req.imageUrl()));
        p.setCategory(blankToNull(req.category()));
        return ProductResponse.from(productRepository.save(p));
    }

    public ProductResponse updateStock(Long id, int stock) {
        Product p = getOrThrow(id);
        p.setStock(stock);
        return ProductResponse.from(p);
    }

    /** Ürünün fotoğrafını değiştirir; eski yüklenmiş fotoğraf diskten silinir. */
    public ProductResponse updateImage(Long id, MultipartFile file) {
        Product p = getOrThrow(id);
        String newUrl = fileStorageService.save(file);
        fileStorageService.deleteIfLocal(p.getImageUrl());
        p.setImageUrl(newUrl);
        return ProductResponse.from(p);
    }

    Product getOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ürün bulunamadı"));
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
