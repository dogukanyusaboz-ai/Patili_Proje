package com.patili.shop.service;

import com.patili.shop.dto.CardRequest;
import com.patili.shop.exception.BadRequestException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.YearMonth;

/**
 * Ödeme SİMÜLASYONU: gerçek bir banka ya da ödeme şirketine bağlanmaz.
 * Kartı doğrular (numara, son kullanma tarihi) ve başarılı sayar.
 * Kart numarası ve CVV saklanmaz, loglanmaz; sadece son 4 hane geri döner.
 * Test için: 4242 4242 4242 4242 başarılı, 4000 0000 0000 0002 reddedilir.
 */
@Service
public class PaymentService {

    public String charge(CardRequest card, BigDecimal amount) {
        String number = card.cardNumber().replaceAll("[\\s-]", "");

        if (!number.matches("\\d{13,19}") || !passesLuhn(number)) {
            throw new BadRequestException("Kart numarası geçerli değil");
        }
        if (YearMonth.of(card.expiryYear(), card.expiryMonth()).isBefore(YearMonth.now())) {
            throw new BadRequestException("Kartın son kullanma tarihi geçmiş");
        }
        if (number.equals("4000000000000002")) {
            throw new BadRequestException("Ödeme reddedildi: kartta yeterli bakiye yok (test kartı)");
        }
        return number.substring(number.length() - 4);
    }

    /** Luhn algoritması: kart numarasının yazım hatası olup olmadığını kontrol eder. */
    private boolean passesLuhn(String number) {
        int sum = 0;
        boolean doubleIt = false;
        for (int i = number.length() - 1; i >= 0; i--) {
            int digit = number.charAt(i) - '0';
            if (doubleIt) {
                digit *= 2;
                if (digit > 9) digit -= 9;
            }
            sum += digit;
            doubleIt = !doubleIt;
        }
        return sum % 10 == 0;
    }
}
