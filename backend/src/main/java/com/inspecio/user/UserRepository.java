package com.inspecio.user;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByRole(Role role);

    long countByRoleAndInspectorVerifiedFalse(Role role);

    @Query("select coalesce(sum(u.ratingTotal), 0) from User u")
    long sumRatingTotal();

    @Query("select coalesce(sum(u.ratingCount), 0) from User u")
    long sumRatingCount();
}
