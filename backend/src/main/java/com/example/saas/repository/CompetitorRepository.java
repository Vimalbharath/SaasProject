package com.example.saas.repository;



import com.example.saas.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;



public interface CompetitorRepository extends JpaRepository<Competitor, Long> {
    List<Competitor> findByTournamentId(Long tournamentId);
    Optional<Competitor> findByIdAndTournamentId(Long id, Long tournamentId);
}