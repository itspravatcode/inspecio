package com.inspecio.payment;

import java.math.BigDecimal;

/** Port for charging and refunding. Replace {@link SimulatedPaymentGateway} with a real provider adapter. */
public interface PaymentGateway {

    /** Charges the amount and returns the provider's transaction reference. */
    String charge(BigDecimal amount, PaymentMethod method);

    void refund(String reference);
}
