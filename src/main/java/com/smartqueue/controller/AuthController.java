package com.smartqueue.controller;

import com.smartqueue.entity.User;
import com.smartqueue.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public String register(@RequestBody User user) {
        user.setRole("USER");
        userRepository.save(user);
        return "User registered successfully";
    }

    @PostMapping("/login")
    public String login(@RequestBody User loginUser) {
        User user = userRepository.findByEmail(loginUser.getEmail())
                .orElseThrow(() -> new RuntimeException("Email not found"));

        if (user.getPassword().equals(loginUser.getPassword())) {
            return "Login successful";
        } else {
            return "Invalid password";
        }
    }
    
}