package com.inspecio.payment;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Always-succeeding gateway used until a real payment provider is integrated. */
@Component
public class SimulatedPaymentGateway implements PaymentGateway {

    private static final Logger log = LoggerFactory.getLogger(SimulatedPaymentGateway.class);

    @Override
    public String charge(BigDecimal amount, PaymentMethod method) {
        String reference = "PAY-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase(Locale.ROOT);
        log.info("Simulated charge of {} via {} -> {}", amount, method, reference);
        return reference;
    }

    @Override
    public void refund(String reference) {
        log.info("Simulated refund of {}", reference);
    }
}
