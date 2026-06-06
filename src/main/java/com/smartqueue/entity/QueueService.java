package com.smartqueue.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class QueueService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String serviceName;

    private int averageServiceTime;

    @ManyToOne
    @JoinColumn(name = "organization_id")
    private Organization organization;
}