package com.example.saas.repository;

import com.example.saas.model.CreditRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CreditRequestRepository extends JpaRepository<CreditRequest, Long> {
    List<CreditRequest> findByStatusOrderByRequestedAtAsc(CreditRequest.Status status);
    List<CreditRequest> findByUserIdOrderByRequestedAtDesc(Long userId);
    boolean existsByUserIdAndStatus(Long userId, CreditRequest.Status status);
}