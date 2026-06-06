package com.smartqueue.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QueueStatusResponse {

    private String tokenNumber;

    private String status;
    
    private long queuePosition;

    private long peopleAhead;

    private long estimatedWaitingTime;
}