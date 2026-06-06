package com.smartqueue.controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import com.smartqueue.entity.Organization;
import com.smartqueue.repository.OrganizationRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organizations")
@CrossOrigin("*")
public class OrganizationController {

    private final OrganizationRepository organizationRepository;

    public OrganizationController(OrganizationRepository organizationRepository) {
        this.organizationRepository = organizationRepository;
    }

    @PostMapping
    public Organization addOrganization(@RequestBody Organization organization) {

        boolean exists = organizationRepository.findAll()
                .stream()
                .anyMatch(org ->
                        org.getName().equalsIgnoreCase(organization.getName()));

        if (exists) {
            throw new RuntimeException("Organization already exists");
        }

        return organizationRepository.save(organization);
    }
    @GetMapping
    public List<Organization> getAllOrganizations() {
        return organizationRepository.findAll();
    }
    @DeleteMapping("/{id}")
    public String deleteOrganization(@PathVariable Long id) {

        organizationRepository.deleteById(id);

        return "Organization deleted successfully";
    }
}