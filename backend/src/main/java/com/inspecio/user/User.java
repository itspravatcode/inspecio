package com.inspecio.user;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(nullable = false, length = 30)
    private String phone;

    @Column(nullable = false, length = 500)
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    /** Only set for inspectors. */
    @Column(name = "employee_no", length = 20)
    private String employeeNo;

    @Column(name = "photo_url", length = 1000)
    private String photoUrl;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified;

    /** Inspectors must be approved by an admin before they can take jobs. */
    @Column(name = "inspector_verified", nullable = false)
    private boolean inspectorVerified;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "rating_total", nullable = false)
    private int ratingTotal;

    @Column(name = "rating_count", nullable = false)
    private int ratingCount;

    public User(String fullName, String email, String passwordHash, String phone, String address, Role role) {
        this.fullName = fullName;
        this.email = email;
        this.passwordHash = passwordHash;
        this.phone = phone;
        this.address = address;
        this.role = role;
    }

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public boolean isClient() {
        return role == Role.CLIENT;
    }

    public boolean isInspector() {
        return role == Role.INSPECTOR;
    }

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    /** Average review score rounded to one decimal, or null when there are no reviews. */
    public Double averageRating() {
        return ratingCount == 0 ? null : Math.round(ratingTotal * 10.0 / ratingCount) / 10.0;
    }

    public void addRating(int rating) {
        ratingTotal += rating;
        ratingCount++;
    }
}
