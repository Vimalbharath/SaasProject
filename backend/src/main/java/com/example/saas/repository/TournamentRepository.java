package com.example.saas.repository;
import com.example.saas.model.*;
import com.example.saas.dto.*;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TournamentRepository extends JpaRepository<Tournament, Long> {
	List<Tournament> findByTenantId(Long tenantId);
	List<Tournament> findByIsPublicTrue();
	@Query("""
			SELECT new com.example.saas.dto.PublicTournamentDTO(
			t.id,t.title,t.tenant.id,t.tenant.name,t.maleLabel,t.femaleLabel,t.isPublic
			)
			FROM Tournament t
			JOIN t.tenant
			WHERE t.isPublic = true
			""")
	List<PublicTournamentDTO> findPublicTournamentWithTenantName();
	void deleteByTenantId(Long id);
	Optional<Tournament> findByIdAndTenantId(Long tournamentId, Long tenantId);
}
