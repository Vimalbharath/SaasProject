package com.example.saas.controller;

import com.example.saas.model.*;
import com.example.saas.model.TenantStatus;
import com.example.saas.repository.GameRepository;
import com.example.saas.repository.TenantRepository;
import com.example.saas.repository.UserRepository;
import com.example.saas.dto.*;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/super-admin")
@CrossOrigin(origins = "*")
public class SuperAdminController {

    private final TenantRepository tenantRepo;
    private final UserRepository userRepo;
    private final GameRepository gameRepo;

    public SuperAdminController(TenantRepository tenantRepo,UserRepository userRepo, GameRepository gameRepo) {
        this.tenantRepo = tenantRepo;
		this.userRepo = userRepo;
		this.gameRepo = gameRepo;
    }
    
    @GetMapping("/users")
    public List<AdminUserDTO> getAllUsers() {
        return userRepo.findAll().stream()
                .map(u -> new AdminUserDTO(
                        u.getId(),
                        u.getFullName(),
                        u.getUsername(),
                        u.getEmail(),
                        u.getAvatarUrl(),
                        u.getJoinedAt(),
                        u.getRole() != null ? u.getRole().name().replaceFirst("^ROLE_", "") : "PLAYER",
                        u.getCredits(),
                        u.getTenant() != null ? u.getTenant().getId() : null,
                        u.getTenant() != null ? u.getTenant().getName() : null,
                        u.getTenant() != null && u.getTenant().getStatus() != null
                                ? u.getTenant().getStatus().name()
                                : null
                ))
                .toList();
    }

    @PostMapping("/users/{id}/add-credits")
    public ResponseEntity<AdminUserDTO> addCreditsToUser(
            @PathVariable Long id,
            @RequestParam(defaultValue = "100") int amount
    ) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        int safeAmount = amount > 0 ? amount : 100;
        user.setCredits(user.getCredits() + safeAmount);
        user = userRepo.save(user);

        return ResponseEntity.ok(new AdminUserDTO(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getJoinedAt(),
                user.getRole() != null ? user.getRole().name().replaceFirst("^ROLE_", "") : "PLAYER",
                user.getCredits(),
                user.getTenant() != null ? user.getTenant().getId() : null,
                user.getTenant() != null ? user.getTenant().getName() : null,
                user.getTenant() != null && user.getTenant().getStatus() != null
                        ? user.getTenant().getStatus().name()
                        : null
        ));
    }

    @GetMapping("/pending-tenants")
    public List<Tenant> getPendingTenants() {
        return tenantRepo.findByStatus(TenantStatus.PENDING);
    }

    @GetMapping("/tenants")
    public List<Tenant> getAllTenants() {
        return tenantRepo.findAll();
    }

    @PutMapping("/tenants/{id}/approve")
    public Tenant approveTenant(@PathVariable Long id) {
        Tenant tenant = tenantRepo.findById(id).orElseThrow(() -> new RuntimeException("Tenant not found"));
        tenant.setStatus(TenantStatus.APPROVED);
        return tenantRepo.save(tenant);
    }

    // NEW: Delete Tenant option for Super Admin
    @DeleteMapping("/tenants/{id}")
    @Transactional
    public ResponseEntity<?> deleteTenant(@PathVariable Long id) {
        Tenant tenant = tenantRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        gameRepo.deleteByTenantId(id);
        userRepo.deleteByTenantId(id);
        tenantRepo.delete(tenant);

        return ResponseEntity.ok("Tenant deleted successfully.");
    }
    
    
}