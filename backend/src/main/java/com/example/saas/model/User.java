package com.example.saas.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(name = "full_name")
    private String fullName;

    @Column(unique = true)
    private String email;

    @Column(name = "avatar_url")
    private String avatarUrl;

    @CreationTimestamp
    @Column(name = "joined_at", updatable = false)
    private Instant joinedAt;

    @JsonIgnore
    private String password;

    @Enumerated(EnumType.STRING)
    private Role role;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tenant_id")
    private Tenant tenant; // Nullable for Super Admin
    
    @Column(name = "free_credits_claimed", nullable = false, columnDefinition = "boolean default false")
    private boolean freeCreditsClaimed = false;

    @Column(name = "credits", nullable = false, columnDefinition = "integer default 0")
    private Integer credits = 0;

    public boolean isFreeCreditsClaimed() { return freeCreditsClaimed; }
    public void setFreeCreditsClaimed(boolean freeCreditsClaimed) { this.freeCreditsClaimed = freeCreditsClaimed; }

    public Integer getCredits() {
        return credits != null ? credits : 0;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public User() {}

    public User(String username, String password, Role role, Tenant tenant) {
        this.username = username;
        this.password = password;
        this.role = role;
        this.tenant = tenant;
        this.fullName = username;
    }


    // Getters and Setters
    public Long getId() { return id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getFullName() { return fullName != null ? fullName : username; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public Instant getJoinedAt() { return joinedAt; }
    public void setJoinedAt(Instant joinedAt) { this.joinedAt = joinedAt; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public Tenant getTenant() { return tenant; }
    public void setTenant(Tenant tenant) { this.tenant = tenant; }
}