package com.bank.app.service;

import com.bank.app.dto.AccountDtos.*;
import com.bank.app.entity.Account;
import com.bank.app.entity.Transaction;
import com.bank.app.entity.User;
import com.bank.app.exception.ApiException;
import com.bank.app.repository.AccountRepository;
import com.bank.app.repository.TransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public AccountService(AccountRepository accountRepository, TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    public AccountResponse createAccount(User user) {
        String accountNumber = generateAccountNumber();
        Account account = Account.builder()
                .userId(user.getId())
                .accountNumber(accountNumber)
                .balance(BigDecimal.ZERO)
                .build();
        account = accountRepository.save(account);
        return toResponse(account);
    }

    public List<AccountResponse> getUserAccounts(User user) {
        return accountRepository.findByUserId(user.getId()).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public AccountResponse getAccount(Long accountId, User user) {
        Account account = findOwnedAccount(accountId, user);
        return toResponse(account);
    }

    @Transactional
    public AccountResponse deposit(AmountRequest req, User user) {
        Account account = findOwnedAccount(req.getAccountId(), user);
        account.setBalance(account.getBalance().add(req.getAmount()));
        accountRepository.save(account);

        transactionRepository.save(Transaction.builder()
                .toAccount(account.getAccountId())
                .amount(req.getAmount())
                .type("DEPOSIT")
                .build());

        return toResponse(account);
    }

    @Transactional
    public AccountResponse withdraw(AmountRequest req, User user) {
        Account account = findOwnedAccount(req.getAccountId(), user);
        if (account.getBalance().compareTo(req.getAmount()) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient balance");
        }
        account.setBalance(account.getBalance().subtract(req.getAmount()));
        accountRepository.save(account);

        transactionRepository.save(Transaction.builder()
                .fromAccount(account.getAccountId())
                .amount(req.getAmount())
                .type("WITHDRAW")
                .build());

        return toResponse(account);
    }

    @Transactional
    public void transfer(TransferRequest req, User user) {
        if (req.getFromAccountId().equals(req.getToAccountId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot transfer to the same account");
        }
        Account from = findOwnedAccount(req.getFromAccountId(), user);
        Account to = accountRepository.findById(req.getToAccountId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Destination account not found"));

        if (from.getBalance().compareTo(req.getAmount()) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient balance");
        }

        from.setBalance(from.getBalance().subtract(req.getAmount()));
        to.setBalance(to.getBalance().add(req.getAmount()));
        accountRepository.save(from);
        accountRepository.save(to);

        transactionRepository.save(Transaction.builder()
                .fromAccount(from.getAccountId())
                .toAccount(to.getAccountId())
                .amount(req.getAmount())
                .type("TRANSFER")
                .build());
    }

    public List<TransactionResponse> getTransactions(Long accountId, User user) {
        findOwnedAccount(accountId, user);
        return transactionRepository.findByAccountId(accountId).stream()
                .map(t -> TransactionResponse.builder()
                        .txnId(t.getTxnId())
                        .fromAccount(t.getFromAccount())
                        .toAccount(t.getToAccount())
                        .amount(t.getAmount())
                        .type(t.getType())
                        .date(t.getDate())
                        .build())
                .collect(Collectors.toList());
    }

    private Account findOwnedAccount(Long accountId, User user) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found"));
        if (!account.getUserId().equals(user.getId()) && !"ADMIN".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not own this account");
        }
        return account;
    }

    private AccountResponse toResponse(Account a) {
        return AccountResponse.builder()
                .accountId(a.getAccountId())
                .userId(a.getUserId())
                .accountNumber(a.getAccountNumber())
                .balance(a.getBalance())
                .createdAt(a.getCreatedAt())
                .build();
    }

    private String generateAccountNumber() {
        Random r = new Random();
        StringBuilder sb = new StringBuilder("AC");
        for (int i = 0; i < 10; i++) sb.append(r.nextInt(10));
        return sb.toString();
    }
}
