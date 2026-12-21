package com.patili.shop.config;

import com.patili.shop.entity.Product;
import com.patili.shop.entity.Role;
import com.patili.shop.entity.User;
import com.patili.shop.repository.ProductRepository;
import com.patili.shop.repository.UserRepository;
import com.patili.shop.service.FileStorageService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.util.List;

/**
 * Uygulama her açıldığında çalışır:
 * - Kullanıcı yoksa demo admin ve demo kullanıcıyı ekler.
 * - 30 örnek üründen veritabanında olmayanları ekler (var olanlara dokunmaz).
 * - Fotoğrafı olmayan ürünler için "uploads" klasöründe imageKey adlı bir dosya (örn. kedi-mamasi.png) varsa bağlar.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    /** Bir örnek ürünün bilgileri. imageKey: fotoğraf dosyasının uzantısız adı. */
    private record Seed(String name, String description, String price, int stock, String category, String imageKey) {
    }

    private static final List<Seed> PRODUCTS = List.of(
            new Seed("Yetişkin Kedi Maması 2 kg", "Tavuklu ve pirinçli, tüm ırklar için dengeli kuru mama.", "429.90", 40, "Kedi", "kedi-mamasi"),
            new Seed("Topaklanan Kedi Kumu 10 L", "Güçlü topaklanma, düşük toz, doğal koku giderici.", "329.00", 35, "Kedi", "kedi-kumu"),
            new Seed("Kedi Tırmalama Tahtası", "Sisal kaplı, ayaklı tırmalama tahtası. Mobilyaları korur.", "249.00", 15, "Kedi", "kedi-tirmalama"),
            new Seed("Yetişkin Köpek Maması 3 kg", "Kuzu etli, orta ve büyük ırklar için kuru mama.", "689.00", 25, "Köpek", "kopek-mamasi"),
            new Seed("Ayarlanabilir Köpek Tasması", "Naylon, yumuşak astarlı, boyuna göre ayarlanabilir tasma.", "179.90", 50, "Köpek", "kopek-tasmasi"),
            new Seed("Köpek Ödül Maması 200 g", "Eğitim sırasında verilebilen tavuklu, düşük yağlı ödül bisküvisi.", "89.90", 80, "Köpek", "kopek-odul"),
            new Seed("Muhabbet Kuşu Yemi 500 g", "Darı, kanarya tohumu ve yulaf karışımı, vitaminli.", "79.00", 60, "Kuş", "kus-yemi"),
            new Seed("Kuş Kafesi (Orta Boy)", "Yemlik, suluk ve tünek çubuğu dahil, kolay temizlenen tabanlı kafes.", "899.00", 8, "Kuş", "kus-kafesi"),
            new Seed("Akvaryum Balık Yemi 100 ml", "Süs balıkları için pul yem, renkleri canlı tutar.", "69.90", 70, "Balık", "balik-yemi"),
            new Seed("Tüylü Kedi Oltası", "Tüylü ve zil sesli, kedinin av içgüdüsünü harekete geçirir.", "59.90", 45, "Oyuncak", "kedi-oltasi"),
            new Seed("Köpek Çiğneme Topu", "Dayanıklı kauçuk, diş ve diş eti temizliğine yardımcı.", "74.90", 4, "Oyuncak", "kopek-topu"),
            new Seed("Paslanmaz Çelik Mama Kabı", "Kaymaz tabanlı, yıkaması kolay mama ve su kabı.", "119.00", 30, "Aksesuar", "mama-kabi"),
            new Seed("Yavru Kedi Maması 1,5 kg", "Gelişim için protein ve kalsiyum açısından zengin yavru kedi maması.", "389.90", 30, "Kedi", "yavru-kedi-mamasi"),
            new Seed("Kedi Yaş Mama 12'li Paket", "Parça etli sos içinde, tek öğünlük 12 adet poşet.", "299.00", 45, "Kedi", "kedi-yas-mama"),
            new Seed("Kedi Taşıma Çantası", "Havalandırmalı, ön kapaklı, veteriner ziyaretleri için sağlam taşıma çantası.", "549.00", 12, "Kedi", "kedi-tasima-cantasi"),
            new Seed("Yumuşak Kedi Yatağı", "Peluş kumaşlı, yıkanabilir, yuvarlak kedi yatağı.", "459.00", 20, "Kedi", "kedi-yatagi"),
            new Seed("Kapaklı Kedi Tuvaleti", "Koku ve kum dağılmasını önleyen kapaklı tuvalet kabı.", "379.00", 14, "Kedi", "kedi-tuvaleti"),
            new Seed("Yavru Köpek Maması 3 kg", "Küçük ve orta ırk yavru köpekler için kuru mama.", "649.00", 22, "Köpek", "yavru-kopek-mamasi"),
            new Seed("Köpek Yatağı (Orta Boy)", "Destekli minderli, yıkanabilir kılıflı köpek yatağı.", "599.00", 10, "Köpek", "kopek-yatagi"),
            new Seed("Köpek Gezdirme Kayışı 3 m", "Dayanıklı naylon, tutması rahat saplı ve çelik kopçalı.", "149.90", 40, "Köpek", "kopek-kayisi"),
            new Seed("Köpek Şampuanı 250 ml", "Cildi kurutmayan, hoş kokulu ve pompalı köpek şampuanı.", "129.00", 35, "Köpek", "kopek-sampuani"),
            new Seed("Köpek Taşıma Çantası", "Seyahat için katlanabilir, havalandırmalı taşıma çantası.", "699.00", 9, "Köpek", "kopek-tasima-cantasi"),
            new Seed("Kanarya Yemi 500 g", "Kanarya için tohum karışımı, vitamin ve mineral katkılı.", "85.00", 50, "Kuş", "kanarya-yemi"),
            new Seed("Kuş Oyuncağı (Salıncak ve Ayna)", "Zil ve aynalı küçük salıncak, kuşların oyalanması için.", "94.90", 25, "Oyuncak", "kus-oyuncagi"),
            new Seed("Kuş Suluk ve Banyo Seti", "Kafese takılan suluk ve küçük banyo kabı seti.", "109.00", 18, "Kuş", "kus-suluk"),
            new Seed("Akvaryum 30 L Cam Set", "Kapak ve led aydınlatmalı, başlangıç seviyesi cam akvaryum.", "1299.00", 6, "Balık", "akvaryum"),
            new Seed("Akvaryum İç Filtresi", "Sessiz çalışan, 30-60 litre için iç filtre.", "349.00", 15, "Balık", "akvaryum-filtresi"),
            new Seed("Akvaryum Dekor Seti", "Kale, kayalar ve yapay bitkilerden oluşan dekor seti.", "169.00", 28, "Balık", "akvaryum-dekor"),
            new Seed("Peluş Köpek Oyuncağı", "Sesli, yıkanabilir, yumuşak peluş oyuncak.", "89.90", 33, "Oyuncak", "pelus-oyuncak"),
            new Seed("Kedi Lazer Işık Oyuncağı", "Kedileri hareket ettiren kalem tipi lazer ışıklı oyuncak.", "99.90", 27, "Oyuncak", "kedi-lazer")
    );

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;

    public DataSeeder(UserRepository userRepository, ProductRepository productRepository,
                      PasswordEncoder passwordEncoder, FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
        this.fileStorageService = fileStorageService;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            createUser("Admin", "admin@patili.com", "Admin123!", Role.ADMIN);
            createUser("Demo Kullanıcı", "user@patili.com", "User1234", Role.USER);
        }
        seedProducts();
    }

    private void seedProducts() {
        for (Seed s : PRODUCTS) {
            Product p = productRepository.findFirstByName(s.name()).orElseGet(() -> createProduct(s));
            if (p.getImageUrl() == null) {
                String url = findLocalImage(s.imageKey());
                if (url != null) {
                    p.setImageUrl(url);
                    productRepository.save(p);
                }
            }
        }
    }

    private Product createProduct(Seed s) {
        Product p = new Product();
        p.setName(s.name());
        p.setDescription(s.description());
        p.setPrice(new BigDecimal(s.price()));
        p.setStock(s.stock());
        p.setCategory(s.category());
        return productRepository.save(p);
    }

    /** uploads klasöründe key.jpg / key.jpeg / key.png / key.webp var mı bakar. */
    private String findLocalImage(String key) {
        for (String ext : List.of(".jpg", ".jpeg", ".png", ".webp")) {
            if (Files.exists(fileStorageService.getRoot().resolve(key + ext))) {
                return "/uploads/" + key + ext;
            }
        }
        return null;
    }

    private void createUser(String fullName, String email, String rawPassword, Role role) {
        User u = new User();
        u.setFullName(fullName);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(rawPassword)); // şifre BCrypt ile şifrelenip saklanır
        u.setRole(role);
        userRepository.save(u);
    }
}
