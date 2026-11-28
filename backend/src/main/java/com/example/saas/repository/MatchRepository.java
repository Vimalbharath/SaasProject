package com.example.saas.repository;


import com.example.saas.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;


public interface MatchRepository extends JpaRepository<Match, Long> {
    List<Match> findByTournamentId(Long tournamentId);
    List<Match> findByTournamentIdAndIsPublicTrue(Long tournamentId);
    Optional<Match> findByIdAndTournamentId(Long id, Long tournamentId);
}