package com.smartqueue.controller;

import com.smartqueue.entity.Organization;
import com.smartqueue.entity.QueueService;
import com.smartqueue.repository.OrganizationRepository;
import com.smartqueue.repository.QueueServiceRepository;
import com.smartqueue.repository.TokenRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
@CrossOrigin("*")
public class QueueServiceController {

    private final QueueServiceRepository queueServiceRepository;
    private final OrganizationRepository organizationRepository;
    private final TokenRepository tokenRepository; 
    
    public QueueServiceController(
            QueueServiceRepository queueServiceRepository,
            OrganizationRepository organizationRepository,
            TokenRepository tokenRepository) {

        this.queueServiceRepository = queueServiceRepository;
        this.organizationRepository = organizationRepository;
        this.tokenRepository = tokenRepository;
    }
    @PostMapping("/{organizationId}")
    public QueueService addService(
            @PathVariable Long organizationId,
            @RequestBody QueueService queueService) {

        Organization organization = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new RuntimeException("Organization not found"));

        queueService.setOrganization(organization);
        return queueServiceRepository.save(queueService);
    }

    @GetMapping
    public List<QueueService> getAllServices() {
        return queueServiceRepository.findAll();
    }

    @GetMapping("/organization/{organizationId}")
    public List<QueueService> getServicesByOrganization(@PathVariable Long organizationId) {
        return queueServiceRepository.findByOrganizationId(organizationId);
    }
 
    @DeleteMapping("/{id}")
    public String deleteService(@PathVariable Long id) {

        if (tokenRepository.existsByQueueServiceId(id)) {
            return "Cannot delete. Tokens are linked to this service.";
        }

        queueServiceRepository.deleteById(id);

        return "Service Deleted Successfully";
    }
}