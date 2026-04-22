package com.bank.app.controller;

import com.bank.app.dto.AccountDtos.*;
import com.bank.app.entity.User;
import com.bank.app.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping
    public ResponseEntity<AccountResponse> create(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(accountService.createAccount(user));
    }

    @GetMapping
    public ResponseEntity<List<AccountResponse>> myAccounts(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(accountService.getUserAccounts(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getOne(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(accountService.getAccount(id, user));
    }

    @PostMapping("/deposit")
    public ResponseEntity<AccountResponse> deposit(@Valid @RequestBody AmountRequest req,
                                                   @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(accountService.deposit(req, user));
    }

    @PostMapping("/withdraw")
    public ResponseEntity<AccountResponse> withdraw(@Valid @RequestBody AmountRequest req,
                                                    @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(accountService.withdraw(req, user));
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@Valid @RequestBody TransferRequest req,
                                      @AuthenticationPrincipal User user) {
        accountService.transfer(req, user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/transactions")
    public ResponseEntity<List<TransactionResponse>> transactions(@PathVariable Long id,
                                                                  @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(accountService.getTransactions(id, user));
    }
}
