package com.example.saas.repository;


import com.example.saas.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DivisionNodeRepository extends JpaRepository<DivisionNode, Long> {
    List<DivisionNode> findByTournamentId(Long tournamentId);
}