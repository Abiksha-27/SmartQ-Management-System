package com.smartqueue.controller;
import com.smartqueue.dto.QueueStatusResponse;
import com.smartqueue.entity.QueueService;
import com.smartqueue.entity.Token;
import com.smartqueue.entity.User;
import com.smartqueue.repository.QueueServiceRepository;
import com.smartqueue.repository.TokenRepository;
import com.smartqueue.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/tokens")
@CrossOrigin("*")
public class TokenController {

    private final TokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final QueueServiceRepository queueServiceRepository;

    public TokenController(TokenRepository tokenRepository,
                           UserRepository userRepository,
                           QueueServiceRepository queueServiceRepository) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.queueServiceRepository = queueServiceRepository;
    }

    @PostMapping("/book")
    public Token bookToken(@RequestParam Long userId,
                           @RequestParam Long serviceId,
                           @RequestParam String customerName) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        QueueService service = queueServiceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Service not found"));

        long count = tokenRepository.countByQueueServiceId(serviceId) + 1;

        String tokenNumber = "TKN-" + serviceId + "-" + String.format("%03d", count);

        Token token = new Token();
        token.setUser(user);
        token.setQueueService(service);
        token.setTokenNumber(tokenNumber);
        token.setStatus("WAITING");
        token.setCreatedTime(LocalDateTime.now());
        token.setCustomerName(customerName);

        return tokenRepository.save(token);
    }

    @GetMapping
    public List<Token> getAllTokens() {
        return tokenRepository.findAll();
    }

    @GetMapping("/waiting/{serviceId}")
    public List<Token> getWaitingTokens(@PathVariable Long serviceId) {
        return tokenRepository.findByQueueServiceIdAndStatus(serviceId, "WAITING");
    }
    @GetMapping("/status/{tokenId}")
    public QueueStatusResponse getQueueStatus(@PathVariable Long tokenId) {

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new RuntimeException("Token not found"));

        if (!token.getStatus().equals("WAITING")) {
            return new QueueStatusResponse(
                    token.getTokenNumber(),
                    token.getStatus(),
                    0,
                    0,
                    0
            );
        }

        long peopleAhead = tokenRepository
                .findByQueueServiceIdAndStatus(
                        token.getQueueService().getId(),
                        "WAITING")
                .stream()
                .filter(t -> t.getId() < tokenId)
                .count();

        long queuePosition = peopleAhead + 1;

        long estimatedTime =
                peopleAhead * token.getQueueService().getAverageServiceTime();

        return new QueueStatusResponse(
                token.getTokenNumber(),
                token.getStatus(),
                queuePosition,
                peopleAhead,
                estimatedTime
        );
    }
    @PutMapping("/cancel/{id}")
    public Token cancelToken(@PathVariable Long id) {

        Token token = tokenRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Token not found"));

        token.setStatus("CANCELLED");

        return tokenRepository.save(token);
    }

}