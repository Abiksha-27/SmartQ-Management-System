package com.smartqueue.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Token {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tokenNumber;

    private String status;
    private String customerName;

    private LocalDateTime createdTime;

    @ManyToOne
    private User user;

    @ManyToOne
    private QueueService queueService;
}