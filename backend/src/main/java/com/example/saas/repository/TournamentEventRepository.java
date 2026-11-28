package com.example.saas.repository;


import com.example.saas.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TournamentEventRepository extends JpaRepository<TournamentEvent, Long> {
    List<TournamentEvent> findByTournamentId(Long tournamentId);
    Optional<TournamentEvent> findByIdAndTournamentId(Long id, Long tournamentId);
}