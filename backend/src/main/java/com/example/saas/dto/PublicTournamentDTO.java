package com.example.saas.dto;

public record PublicTournamentDTO (
	Long id,
	String title,
	Long tenantID,
	String tenantName,
	String maleLabel,
	String femaleLabel,
	boolean isPublic
	
) {
	
}
