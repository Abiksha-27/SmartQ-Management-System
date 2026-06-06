package com.smartqueue.repository;

import com.smartqueue.entity.QueueService;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QueueServiceRepository extends JpaRepository<QueueService, Long> {

    List<QueueService> findByOrganizationId(Long organizationId);
}