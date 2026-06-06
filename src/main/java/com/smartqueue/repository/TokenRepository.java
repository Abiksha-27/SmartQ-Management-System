package com.smartqueue.repository;

import com.smartqueue.entity.Token;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TokenRepository extends JpaRepository<Token, Long> {


    boolean existsByQueueServiceId(Long serviceId);
    long countByQueueServiceId(Long serviceId);
    List<Token> findByQueueServiceIdAndStatus(Long serviceId, String status);
}