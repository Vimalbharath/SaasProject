package com.example.saas.controller;

import com.example.saas.model.*;
import com.example.saas.model.TournamentEnums.CompetitorScope;
import com.example.saas.model.TournamentEnums.StandingsMode;
import com.example.saas.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import com.example.saas.dto.*;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "*")
public class PublicController {

    private final GameRepository gameRepo;
    private final TenantRepository tenantRepo;
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final TournamentRepository tournamentRepo;

    public PublicController(GameRepository gameRepo, TenantRepository tenantRepo, UserRepository userRepo,TournamentRepository tournamentRepo, PasswordEncoder encoder) {
        this.gameRepo = gameRepo;
        this.tenantRepo = tenantRepo;
        this.userRepo = userRepo;
        this.tournamentRepo=tournamentRepo;
        this.encoder = encoder;
    }
    
    @GetMapping("/health")
    public String health() { return "I am Healthy"; }

    @GetMapping("/games")
    public List<Game> getPublicGames() { return gameRepo.findByIsPublicTrue(); }

    @PostMapping("/register-tenant")
    public ResponseEntity<?> registerTenant(@RequestBody TenantRegisterDTO dto) {
        if (dto.getUsername() == null || dto.getUsername().isBlank() ||
            dto.getPassword() == null || dto.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body("Username and password are required.");
        }
        if (userRepo.existsByUsername(dto.getUsername().trim())) {
            return ResponseEntity.badRequest().body("Username is already taken.");
        }
        if (dto.getEmail() != null && !dto.getEmail().isBlank() && userRepo.existsByEmail(dto.getEmail().trim())) {
            return ResponseEntity.badRequest().body("Email is already registered.");
        }

        Tenant tenant = new Tenant(dto.getOrganizationName(), dto.getTier());
        tenant.setStatus(TenantStatus.PENDING);
        tenant = tenantRepo.save(tenant);

        User admin = new User(dto.getUsername().trim(), encoder.encode(dto.getPassword()), Role.ROLE_TENANT_ADMIN, tenant);
        admin.setFullName(dto.getFullName() != null && !dto.getFullName().isBlank()
                ? dto.getFullName().trim()
                : dto.getUsername().trim());
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            admin.setEmail(dto.getEmail().trim());
        }
        userRepo.save(admin);

        return ResponseEntity.ok("Tenant account registration submitted successfully. Pending Super Admin approval.");
    }

    public static class TenantRegisterDTO {
        private String organizationName;
        private String tier;
        private String fullName;
        private String email;
        private String username;
        private String password;

        public String getOrganizationName() { return organizationName; }
        public String getTier() { return tier; }
        public String getFullName() { return fullName; }
        public String getEmail() { return email; }
        public String getUsername() { return username; }
        public String getPassword() { return password; }
    }

    
    
    @GetMapping("/tenants")
    public List<Tenant> getApprovedTenants() {
        return tenantRepo.findByStatus(TenantStatus.APPROVED);
    }
    
    @GetMapping("/tournaments")
    public List<PublicTournamentDTO> getPublicTournaments( ) {
        return tournamentRepo.findPublicTournamentWithTenantName();
    }
    
    @PostMapping("/register-user")
    public ResponseEntity<?> registerUser(@RequestBody UserRegisterDTO dto) {
        if (dto.getUsername() == null || dto.getUsername().isBlank() ||
            dto.getPassword() == null || dto.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body("Username and password are required.");
        }

        String cleanUsername = dto.getUsername().trim();
        if (userRepo.existsByUsername(cleanUsername)) {
            return ResponseEntity.badRequest().body("Username is already taken.");
        }

        String cleanEmail = (dto.getEmail() != null && !dto.getEmail().isBlank())
                ? dto.getEmail().trim()
                : null;
        if (cleanEmail != null && userRepo.existsByEmail(cleanEmail)) {
            return ResponseEntity.badRequest().body("Email is already registered.");
        }

        String cleanFullName = (dto.getFullName() != null && !dto.getFullName().isBlank())
                ? dto.getFullName().trim()
                : cleanUsername;

        User player = new User(
                cleanUsername,
                encoder.encode(dto.getPassword()),
                Role.ROLE_PLAYER,
                null
        );
        player.setFullName(cleanFullName);
        player.setEmail(cleanEmail);
        if (dto.getAvatarUrl() != null && !dto.getAvatarUrl().isBlank()) {
            player.setAvatarUrl(dto.getAvatarUrl().trim());
        }

        userRepo.save(player);
        return ResponseEntity.ok("Player account created successfully. You can now sign in.");
    }

    public static class UserRegisterDTO {
        private String fullName;
        private String username;
        private String email;
        private String password;
        private String avatarUrl;

        public String getFullName() { return fullName; }
        public String getUsername() { return username; }
        public String getEmail() { return email; }
        public String getPassword() { return password; }
        public String getAvatarUrl() { return avatarUrl; }
    }
    
}