package com.bank.app.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AccountDtos {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AccountResponse {
        private Long accountId;
        private Long userId;
        private String accountNumber;
        private BigDecimal balance;
        private LocalDateTime createdAt;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class AmountRequest {
        @NotNull
        private Long accountId;

        @NotNull
        @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
        private BigDecimal amount;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class TransferRequest {
        @NotNull
        private Long fromAccountId;

        @NotNull
        private Long toAccountId;

        @NotNull
        @DecimalMin(value = "0.01")
        private BigDecimal amount;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class TransactionResponse {
        private Long txnId;
        private Long fromAccount;
        private Long toAccount;
        private BigDecimal amount;
        private String type;
        private LocalDateTime date;
    }
}
