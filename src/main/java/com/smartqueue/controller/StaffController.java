package com.smartqueue.controller;

import com.smartqueue.entity.Token;
import com.smartqueue.repository.TokenRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff")
@CrossOrigin("*")
public class StaffController {

    private final TokenRepository tokenRepository;

    public StaffController(TokenRepository tokenRepository) {
        this.tokenRepository = tokenRepository;
    }

    @GetMapping("/queue/{serviceId}")
    public List<Token> getWaitingQueue(@PathVariable Long serviceId) {
        return tokenRepository.findByQueueServiceIdAndStatus(serviceId, "WAITING");
    }

    @PutMapping("/call-next/{serviceId}")
    public Token callNextToken(@PathVariable Long serviceId) {

        List<Token> waitingTokens =
                tokenRepository.findByQueueServiceIdAndStatus(serviceId, "WAITING");

        if (waitingTokens.isEmpty()) {
            throw new RuntimeException("No waiting tokens");
        }

        Token nextToken = waitingTokens.get(0);
        nextToken.setStatus("PROCESSING");

        return tokenRepository.save(nextToken);
    }

    @PutMapping("/complete/{tokenId}")
    public Token completeToken(@PathVariable Long tokenId) {

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new RuntimeException("Token not found"));

        token.setStatus("COMPLETED");

        return tokenRepository.save(token);
    }

    @PutMapping("/skip/{tokenId}")
    public Token skipToken(@PathVariable Long tokenId) {

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new RuntimeException("Token not found"));

        token.setStatus("SKIPPED");

        return tokenRepository.save(token);
    }
}