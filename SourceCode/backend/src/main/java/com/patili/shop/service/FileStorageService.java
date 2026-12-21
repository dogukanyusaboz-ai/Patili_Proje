package com.patili.shop.service;

import com.patili.shop.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/** Yüklenen ürün fotoğraflarını bilgisayardaki "uploads" klasörüne kaydeder. */
@Service
public class FileStorageService {

    private final Path root;

    public FileStorageService(@Value("${app.upload-dir:uploads}") String dir) throws IOException {
        this.root = Paths.get(dir).toAbsolutePath().normalize();
        Files.createDirectories(root);
    }

    public Path getRoot() {
        return root;
    }

    /** Fotoğrafı kaydeder ve tarayıcıdan erişilecek adresi (/uploads/...) döndürür. */
    public String save(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Dosya seçilmedi");
        }
        String ext = extensionOf(file.getContentType());
        if (ext == null) {
            throw new BadRequestException("Sadece JPG, PNG veya WEBP yüklenebilir");
        }
        String name = UUID.randomUUID() + ext; // dosya adı benzersiz olsun
        try {
            Files.copy(file.getInputStream(), root.resolve(name), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new BadRequestException("Dosya kaydedilemedi");
        }
        return "/uploads/" + name;
    }

    /** Eski fotoğraf bizim yüklediğimizse diskten siler (dışarıdan verilen adreslere dokunmaz). */
    public void deleteIfLocal(String url) {
        if (url == null || !url.startsWith("/uploads/")) {
            return;
        }
        Path target = root.resolve(url.substring("/uploads/".length())).normalize();
        if (!target.startsWith(root)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
            // silinemezse önemli değil
        }
    }

    private String extensionOf(String contentType) {
        if (contentType == null) return null;
        return switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> null;
        };
    }
}
