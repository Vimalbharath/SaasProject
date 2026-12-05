package com.example.saas.controller;

import com.example.saas.dto.ChangePasswordRequest;
import com.example.saas.dto.UpdateProfileRequest;
import com.example.saas.dto.UserProfileDTO;
import com.example.saas.model.Role;
import com.example.saas.model.Tenant;
import com.example.saas.model.TenantStatus;
import com.example.saas.model.User;
import com.example.saas.repository.*;
import com.example.saas.security.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/me")
@CrossOrigin(origins = "*")
public class UserProfileController {

    private final UserRepository userRepo;
    private final TenantRepository tenantRepo;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;

    public UserProfileController(
            UserRepository userRepo,
            TenantRepository tenantRepo,
            PasswordEncoder encoder,
            JwtUtils jwtUtils
    ) {
        this.userRepo = userRepo;
        this.tenantRepo = tenantRepo;
        this.encoder = encoder;
        this.jwtUtils = jwtUtils;
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getMyProfile(Authentication auth) {
        User user = getAuthenticatedUser(auth);
        return ResponseEntity.ok(toProfileDTO(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateMyProfile(Authentication auth, @RequestBody UpdateProfileRequest req) {
        User user = getAuthenticatedUser(auth);

        if (req.username() != null && !req.username().isBlank()) {
            String cleanUsername = req.username().trim();
            if (userRepo.existsByUsernameAndIdNot(cleanUsername, user.getId())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Username is already taken."));
            }
            user.setUsername(cleanUsername);
        }

        if (req.email() != null && !req.email().isBlank()) {
            String cleanEmail = req.email().trim();
            if (userRepo.existsByEmailAndIdNot(cleanEmail, user.getId())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Email is already in use."));
            }
            user.setEmail(cleanEmail);
        }

        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
        }

        user.setAvatarUrl(req.avatarUrl() != null && !req.avatarUrl().isBlank() ? req.avatarUrl().trim() : null);

        user = userRepo.save(user);
        return ResponseEntity.ok(toProfileDTO(user));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(Authentication auth, @RequestBody ChangePasswordRequest req) {
        User user = getAuthenticatedUser(auth);

        if (req.currentPassword() == null || !encoder.matches(req.currentPassword(), user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Current password is incorrect."));
        }
        if (req.newPassword() == null || req.newPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "New password must be at least 6 characters."));
        }

        user.setPassword(encoder.encode(req.newPassword()));
        userRepo.save(user);

        return ResponseEntity.ok(Map.of("message", "Password updated successfully."));
    }

    private User getAuthenticatedUser(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            throw new RuntimeException("Unauthenticated request");
        }
        return userRepo.findByUsername(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private UserProfileDTO toProfileDTO(User user) {
        String cleanRole = user.getRole() != null
                ? user.getRole().name().replaceFirst("^ROLE_", "")
                : "USER";
        Long tenantId = user.getTenant() != null ? user.getTenant().getId() : null;
        String tenantName = user.getTenant() != null ? user.getTenant().getName() : null;

        // Wire matchHistory query once Competitor/Roster is linked to User.id
        List<UserProfileDTO.MatchHistoryItemDTO> history = List.of();

        return new UserProfileDTO(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getJoinedAt(),
                cleanRole,
                user.getCredits(),
                tenantId,
                tenantName,
                history
        );
    }
    
    @PostMapping("/create-tenant")
    @Transactional
    public ResponseEntity<?> createTenantForLoggedInUser(
            Authentication auth,
            @RequestBody CreateTenantRequest dto
    ) {
        final int ORG_CREATION_COST = 100;

        if (auth == null || auth.getName() == null) {
            return ResponseEntity.status(401).body(Map.of("message", "You must be logged in to create an organization."));
        }

        if (dto.organizationName() == null || dto.organizationName().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Organization name is required."));
        }

        User user = userRepo.findByUsername(auth.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found."));

        if (user.getTenant() != null) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Your account is already linked to organization: " + user.getTenant().getName()
            ));
        }

        if (user.getCredits() < ORG_CREATION_COST) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Insufficient credits. You need " + ORG_CREATION_COST + " credits, but have " + user.getCredits() + "."
            ));
        }

        // 1. Deduct 100 credits
        user.setCredits(user.getCredits() - ORG_CREATION_COST);

        // 2. Create Tenant
        String tier = (dto.tier() != null && !dto.tier().isBlank()) ? dto.tier().trim() : "FREE";
        Tenant tenant = new Tenant(dto.organizationName().trim(), tier);
        tenant.setStatus(TenantStatus.PENDING); // Or TenantStatus.APPROVED for instant access
        tenant = tenantRepo.save(tenant);

        // 3. Link Tenant & upgrade role while keeping fullName, email & player history
        user.setTenant(tenant);
        if (user.getRole() == Role.ROLE_PLAYER) {
            user.setRole(Role.ROLE_TENANT_ADMIN);
        }
        user = userRepo.save(user);

        // 4. Issue refreshed JWT with ROLE_TENANT_ADMIN and new tenantId
        String refreshedToken = jwtUtils.generateToken(
                user.getUsername(),
                user.getRole().name(),
                tenant.getId()
        );

        return ResponseEntity.ok(Map.of(
                "message", "Organization created! " + ORG_CREATION_COST + " credits used.",
                "token", refreshedToken,
                "role", user.getRole().name(),
                "tenantId", tenant.getId(),
                "tenantName", tenant.getName(),
                "remainingCredits", user.getCredits()
        ));
    }

    public record CreateTenantRequest(String organizationName, String tier) {}
}