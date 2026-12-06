package com.example.saas.controller;

import com.example.saas.dto.ChangePasswordRequest;
import com.example.saas.dto.UpdateProfileRequest;
import com.example.saas.dto.*;
import com.example.saas.model.Role;
import com.example.saas.model.Tenant;
import com.example.saas.model.TenantStatus;
import com.example.saas.model.User;
import com.example.saas.model.CreditRequest;
import com.example.saas.repository.*;
import com.example.saas.security.*;
import com.example.saas.service.TenantTierPolicy;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/me")
@CrossOrigin(origins = "*")
public class UserProfileController {

    private final UserRepository userRepo;
    private final TenantRepository tenantRepo;
    private final PasswordEncoder encoder;
    private final CreditRequestRepository creditRequestRepo;
    private final JwtUtils jwtUtils;
    private final TenantTierPolicy tierPolicy;

    public UserProfileController(
            UserRepository userRepo,
            TenantRepository tenantRepo,
            CreditRequestRepository creditRequestRepo,
            PasswordEncoder encoder,
            JwtUtils jwtUtils,
            TenantTierPolicy tierPolicy
    ) {
        this.userRepo = userRepo;
        this.tenantRepo = tenantRepo;
        this.creditRequestRepo=creditRequestRepo;
        this.encoder = encoder;
        this.jwtUtils = jwtUtils;
        this.tierPolicy=tierPolicy;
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
                user.isFreeCreditsClaimed(),
                user.getCredits(),
                tenantId,
                tenantName,
                history
        );
    }

    @PostMapping("/credits/claim-free")
    @Transactional
    public ResponseEntity<?> claimFreeCredits(Authentication auth) {
        User user = getAuthenticatedUser(auth);

        if (user.isFreeCreditsClaimed()) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "You have already claimed your one-time 100 free credits."
            ));
        }

        int current = user.getCredits() != null ? user.getCredits() : 0;
        user.setCredits(current + 100);
        user.setFreeCreditsClaimed(true);
        user = userRepo.save(user);

        return ResponseEntity.ok(toProfileDTO(user));
    }

    @PostMapping("/credit-requests")
    @Transactional
    public ResponseEntity<?> requestCredits(Authentication auth, @RequestBody CreateCreditRequestBody req) {
        User user = getAuthenticatedUser(auth);

        Integer amount = req != null ? req.amount() : null;
        if (amount == null || (amount != 100 && amount != 300 && amount != 500)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Please choose 100, 300, or 500 credits."
            ));
        }

        if (creditRequestRepo.existsByUserIdAndStatus(user.getId(), CreditRequest.Status.PENDING)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "You already have a pending credit request awaiting Super Admin approval."
            ));
        }

        CreditRequest saved = creditRequestRepo.save(new CreditRequest(user, amount));
        return ResponseEntity.ok(toCreditRequestDTO(saved));
    }

    private CreditRequestDTO toCreditRequestDTO(CreditRequest cr) {
        User u = cr.getUser();
        return new CreditRequestDTO(
                cr.getId(),
                u.getId(),
                u.getFullName(),
                u.getUsername(),
                u.getEmail(),
                u.getCredits(),
                cr.getAmount(),
                cr.getStatus() != null ? cr.getStatus().name() : CreditRequest.Status.PENDING.name(),
                cr.getRequestedAt()
        );
    }
    
    @GetMapping("/credit-requests")
    public List<CreditRequestDTO> getMyCreditRequests(Authentication auth) {
        User user = getAuthenticatedUser(auth);
        return creditRequestRepo.findByUserIdOrderByRequestedAtDesc(user.getId()).stream()
                .map(this::toCreditRequestDTO)
                .toList();
    }
    
    @PostMapping("/upgrade-tenant")
    @Transactional
    public ResponseEntity<?> upgradeTenantTier(
            Authentication auth,
            @RequestBody(required = false) UpgradeTenantRequest req
    ) {
        if (auth == null || auth.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "You must be logged in to upgrade an organization."));
        }

        if (req == null || req.targetTier() == null || req.targetTier().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "targetTier is required (INTERMEDIATE or ADVANCED)."));
        }

        String normalizedTarget = req.targetTier().trim().toUpperCase();
        if (!List.of("INTERMEDIATE", "ADVANCED").contains(normalizedTarget)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid targetTier. Choose INTERMEDIATE or ADVANCED."));
        }

        User user = userRepo.findByUsername(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Authenticated user not found."));

        Tenant tenant = user.getTenant();
        if (tenant == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "No organization found for this account. Create one first."));
        }

        TenantTierPolicy.TierSpec currentSpec = tierPolicy.specForTier(tenant.getTier());
        TenantTierPolicy.TierSpec targetSpec = tierPolicy.specForTier(normalizedTarget);

        int currentRank = TenantTierPolicy.TIER_ORDER.indexOf(currentSpec.tier());
        int targetRank = TenantTierPolicy.TIER_ORDER.indexOf(targetSpec.tier());

        if (targetRank <= currentRank) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", String.format(
                            "Cannot move from %s to %s. Choose a higher tier.",
                            currentSpec.tier(), targetSpec.tier()
                    )
            ));
        }

        int upgradeCost = targetSpec.tierCredits() - currentSpec.tierCredits();
        int currentCredits = user.getCredits() != null ? user.getCredits() : 0;

        if (currentCredits < upgradeCost) {
            return ResponseEntity.badRequest().body(Map.of(
                    "code", "INSUFFICIENT_CREDITS",
                    "message", String.format(
                            "Upgrading %s to %s requires %d credits, but you have %d.",
                            currentSpec.tier(), targetSpec.tier(), upgradeCost, currentCredits
                    ),
                    "requiredCredits", upgradeCost,
                    "currentCredits", currentCredits
            ));
        }

        user.setCredits(currentCredits - upgradeCost);
        userRepo.save(user);

        tenant.setTier(targetSpec.tier());
        tenant = tenantRepo.save(tenant);

        return ResponseEntity.ok(Map.of(
                "message", String.format(
                        "Organization upgraded from %s to %s (%d credits used).",
                        currentSpec.tier(), targetSpec.tier(), upgradeCost
                ),
                "tenantId", tenant.getId(),
                "tenantName", tenant.getName(),
                "previousTier", currentSpec.tier(),
                "tier", tenant.getTier(),
                "creditsUsed", upgradeCost,
                "remainingCredits", user.getCredits(),
                "maxTournaments", targetSpec.maxTournaments(),
                "maxGames", targetSpec.maxGames(),
                "maxMatches", targetSpec.maxMatches()
        ));
    }
    
    @PostMapping("/create-tenant")
    @Transactional
    public ResponseEntity<?> createTenantForLoggedInUser(
            Authentication auth,
            @RequestBody(required = false) CreateTenantRequest dto
    ) {
        if (auth == null || auth.getName() == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("message", "You must be logged in to create an organization."));
        }

        if (dto == null || dto.organizationName() == null || dto.organizationName().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Organization name is required."));
        }

        String normalizedTier = (dto.tier() != null && !dto.tier().isBlank())
                ? dto.tier().trim().toUpperCase()
                : "BASIC";

        if (!List.of("BASIC", "INTERMEDIATE", "ADVANCED").contains(normalizedTier)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid tier. Choose BASIC, INTERMEDIATE, or ADVANCED."));
        }

        User user = userRepo.findByUsername(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Authenticated user not found."));

        if (user.getTenant() != null) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Your account is already linked to organization: " + user.getTenant().getName()
            ));
        }

        TenantTierPolicy.TierSpec spec = tierPolicy.specForTier(normalizedTier);
        int requiredCredits = spec.tierCredits();

        int currentCredits = user.getCredits() != null ? user.getCredits() : 0;
        if (currentCredits < requiredCredits) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", String.format(
                            "%s tier requires %d credits, but you have %d.",
                            spec.tier(), requiredCredits, currentCredits
                    )
            ));
        }

        // 1. Deduct tier-based credits
        user.setCredits(currentCredits - requiredCredits);

        // 2. Create Tenant
        Tenant tenant = new Tenant(dto.organizationName().trim(), spec.tier());
        tenant.setStatus(TenantStatus.APPROVED);
        tenant = tenantRepo.save(tenant);

        // 3. Link Tenant & upgrade role while keeping profile & match history intact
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
                "message", "Organization created! " + requiredCredits + " credits used.",
                "token", refreshedToken,
                "role", user.getRole().name(),
                "tenantId", tenant.getId(),
                "tenantName", tenant.getName(),
                "tier", tenant.getTier(),
                "maxTournaments", spec.maxTournaments(),
                "maxGames", spec.maxGames(),
                "maxMatches", spec.maxMatches(),
                "remainingCredits", user.getCredits()
        ));
    }

    
}