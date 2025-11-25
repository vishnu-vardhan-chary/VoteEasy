<<<<<<< HEAD

package com.voteeasy.service;

import com.voteeasy.dto.ElectionDto;
import com.voteeasy.entity.Candidate;
import com.voteeasy.entity.Election;
import com.voteeasy.repository.ElectionRepository;
import lombok.RequiredArgsConstructor;
=======
package com.voteeasy.service;

import com.voteeasy.dto.CandidateDto;
import com.voteeasy.dto.ElectionDto;
import com.voteeasy.dto.ElectionUpdateDto;
import com.voteeasy.entity.Candidate;
import com.voteeasy.entity.Election;
import com.voteeasy.exceptions.ResourceNotFoundException;
import com.voteeasy.exceptions.ValidationException;
import com.voteeasy.repository.ElectionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
>>>>>>> 6b44b08 (updated features)
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
<<<<<<< HEAD
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ElectionService {
    private final ElectionRepository electionRepository;

    @Transactional
    public Election createElection(ElectionDto electionDto) {
        Election election = Election.builder()
                .title(electionDto.getTitle())
                .description(electionDto.getDescription())
                .startTime(electionDto.getStartTime())
                .endTime(electionDto.getEndTime())
                .status(determineElectionStatus(electionDto.getStartTime(), electionDto.getEndTime()))
                .build();

        if (electionDto.getCandidates() != null) {
            List<Candidate> candidates = electionDto.getCandidates().stream()
                    .map(candidateDto -> Candidate.builder()
                            .name(candidateDto.getName())
                            .description(candidateDto.getDescription())
                            .election(election)
                            .voteCount(0)
                            .build())
                    .collect(Collectors.toList());
            election.setCandidates(candidates);
        }

        return electionRepository.save(election);
    }

    public List<Election> getAllElections() {
        return electionRepository.findAll();
=======
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Service class for managing election operations.
 * Handles business logic for election creation, updates, and validation.
 * 
 * @author VoteEasy Team
 * @version 1.0
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ElectionService {

    private static final int MIN_CANDIDATES_REQUIRED = 2;
    private static final int MIN_ELECTION_DURATION_HOURS = 1;

    private final ElectionRepository electionRepository;

    /**
     * Creates a new election with validated data and candidates.
     */
    @Transactional
    public Election createElection(ElectionDto electionDto) {
        log.info("Creating new election: {}", electionDto.getTitle());
        
        validateElectionData(electionDto);
        validateCandidates(electionDto.getCandidates());
        checkDuplicateElectionTitle(electionDto.getTitle());

        Election election = buildElectionFromDto(electionDto);
        List<Candidate> candidates = buildCandidatesFromDto(electionDto.getCandidates(), election);
        election.setCandidates(candidates);

        return saveElectionSafely(election);
    }

    /**
     * Retrieves all elections with real-time status calculation.
     */
    public List<Election> getAllElections() {
        List<Election> elections = electionRepository.findAllByOrderByStartTimeDesc();
        // Trigger real-time status calculation for all elections
        elections.forEach(Election::getStatus);
        return elections;
>>>>>>> 6b44b08 (updated features)
    }

    public List<Election> getOngoingElections() {
        return electionRepository.findOngoingElections(LocalDateTime.now());
    }

    public List<Election> getCompletedElections() {
        return electionRepository.findCompletedElections(LocalDateTime.now());
    }

<<<<<<< HEAD
    public Election getElectionById(Long id) {
        return electionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Election not found"));
=======
    public List<Election> getUpcomingElections() {
        return electionRepository.findUpcomingElections(LocalDateTime.now());
    }

    /**
     * Retrieves a specific election by its ID with real-time status.
     */
    public Election getElectionById(Long id) {
        Election election = electionRepository.findByIdWithCandidates(id)
                .orElseThrow(() -> new ResourceNotFoundException("Election", "id", id));
        
        // Ensure real-time status calculation
        election.getStatus();
        return election;
    }

    /**
     * Updates an existing election with validation.
     */
    @Transactional
    public Election updateElection(Long id, ElectionUpdateDto updateDto) {
        log.info("Updating election with ID: {}", id);
        
        Election election = getElectionById(id);
        
        validateElectionModification(election);
        validateUpdateData(updateDto, election);
        updateElectionFields(election, updateDto);

        if (updateDto.getCandidates() != null && !updateDto.getCandidates().isEmpty()) {
            updateElectionCandidates(election, updateDto.getCandidates());
        }

        return saveElectionSafely(election);
>>>>>>> 6b44b08 (updated features)
    }

    @Transactional
    public void deleteElection(Long id) {
<<<<<<< HEAD
        electionRepository.deleteById(id);
    }

    private Election.ElectionStatus determineElectionStatus(LocalDateTime startTime, LocalDateTime endTime) {
        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(startTime)) {
            return Election.ElectionStatus.UPCOMING;
        } else if (now.isAfter(endTime)) {
            return Election.ElectionStatus.COMPLETED;
        } else {
            return Election.ElectionStatus.ONGOING;
=======
        log.info("Deleting election with ID: {}", id);
        
        Election election = getElectionById(id);
        validateElectionDeletion(election);
        
        electionRepository.deleteById(id);
        log.info("Election deleted successfully with ID: {}", id);
    }

    // ============ PRIVATE VALIDATION METHODS ============

    private void validateElectionData(ElectionDto electionDto) {
        if (electionDto.getStartTime() == null || electionDto.getEndTime() == null) {
            throw new ValidationException("Start time and end time are required");
        }

        LocalDateTime now = LocalDateTime.now();
        if (electionDto.getStartTime().isBefore(now)) {
            throw new ValidationException("Start time must be in the future");
        }

        if (electionDto.getEndTime().isBefore(electionDto.getStartTime())) {
            throw new ValidationException("End time must be after start time");
        }

        if (electionDto.getEndTime().isBefore(electionDto.getStartTime().plusHours(MIN_ELECTION_DURATION_HOURS))) {
            throw new ValidationException("Election must last at least 1 hour");
        }
    }

    private void validateCandidates(List<CandidateDto> candidates) {
        if (candidates == null || candidates.size() < MIN_CANDIDATES_REQUIRED) {
            throw new ValidationException("At least 2 candidates are required");
        }

        validateCandidateDuplicates(candidates);
    }

    /**
     * Validates and prevents duplicate candidate names.
     */
    private void validateCandidateDuplicates(List<CandidateDto> candidates) {
        Set<String> candidateNames = new HashSet<>();
        
        for (CandidateDto candidate : candidates) {
            String candidateName = candidate.getName().trim();
            
            if (candidateName.isEmpty()) {
                throw new ValidationException("Candidate name cannot be empty");
            }
            
            // Case-insensitive duplicate check
            String lowerCaseName = candidateName.toLowerCase();
            if (!candidateNames.add(lowerCaseName)) {
                throw new ValidationException("Duplicate candidate name: " + candidateName);
            }
        }
    }

    private void checkDuplicateElectionTitle(String title) {
        if (electionRepository.existsByTitleIgnoreCase(title.trim())) {
            throw new ValidationException("Election with title '" + title + "' already exists");
        }
    }

    private void validateElectionModification(Election election) {
        if (!election.isModifiable()) {
            throw new ValidationException(
                "Cannot modify election after it has started. Current status: " + election.getStatus()
            );
        }
    }

    private void validateElectionDeletion(Election election) {
        if (!election.isModifiable()) {
            throw new ValidationException(
                "Cannot delete election after it has started. Current status: " + election.getStatus()
            );
        }
    }

    private void validateUpdateData(ElectionUpdateDto updateDto, Election existingElection) {
        if (updateDto.getTitle() != null && !updateDto.getTitle().equals(existingElection.getTitle())) {
            if (electionRepository.existsByTitleIgnoreCaseAndIdNot(updateDto.getTitle().trim(), existingElection.getId())) {
                throw new ValidationException("Election with title '" + updateDto.getTitle() + "' already exists");
            }
        }

        if (updateDto.getStartTime() != null || updateDto.getEndTime() != null) {
            validateUpdatedElectionDates(existingElection, updateDto);
        }
    }

    private void validateUpdatedElectionDates(Election election, ElectionUpdateDto updateDto) {
        LocalDateTime newStartTime = updateDto.getStartTime() != null ? 
            updateDto.getStartTime() : election.getStartTime();
        LocalDateTime newEndTime = updateDto.getEndTime() != null ? 
            updateDto.getEndTime() : election.getEndTime();
        LocalDateTime now = LocalDateTime.now();

        if (newStartTime.isBefore(now)) {
            throw new ValidationException("Start time must be in the future");
        }

        if (newEndTime.isBefore(newStartTime)) {
            throw new ValidationException("End time must be after start time");
        }

        if (newEndTime.isBefore(newStartTime.plusHours(MIN_ELECTION_DURATION_HOURS))) {
            throw new ValidationException("Election must last at least 1 hour");
        }
    }

    // ============ PRIVATE BUILDER METHODS ============

    private Election buildElectionFromDto(ElectionDto electionDto) {
        return Election.builder()
                .title(electionDto.getTitle().trim())
                .description(electionDto.getDescription() != null ? 
                    electionDto.getDescription().trim() : null)
                .startTime(electionDto.getStartTime())
                .endTime(electionDto.getEndTime())
                .build();
    }

    private List<Candidate> buildCandidatesFromDto(List<CandidateDto> candidateDtos, Election election) {
        return candidateDtos.stream()
                .map(candidateDto -> buildCandidateFromDto(candidateDto, election))
                .collect(Collectors.toList());
    }

    private Candidate buildCandidateFromDto(CandidateDto candidateDto, Election election) {
        return Candidate.builder()
                .name(candidateDto.getName().trim())
                .description(candidateDto.getDescription() != null ? 
                    candidateDto.getDescription().trim() : null)
                .election(election)
                .voteCount(0)
                .build();
    }

    private void updateElectionFields(Election election, ElectionUpdateDto updateDto) {
        if (updateDto.getTitle() != null && !updateDto.getTitle().trim().isEmpty()) {
            election.setTitle(updateDto.getTitle().trim());
        }

        if (updateDto.getDescription() != null) {
            election.setDescription(updateDto.getDescription().trim());
        }

        if (updateDto.getStartTime() != null) {
            election.setStartTime(updateDto.getStartTime());
        }

        if (updateDto.getEndTime() != null) {
            election.setEndTime(updateDto.getEndTime());
        }
    }

    private void updateElectionCandidates(Election election, List<CandidateDto> newCandidates) {
        validateCandidates(newCandidates);
        
        // Clear existing candidates safely
        election.getCandidates().clear();
        
        // Add new candidates with duplicate prevention
        List<Candidate> updatedCandidates = buildCandidatesFromDto(newCandidates, election);
        election.getCandidates().addAll(updatedCandidates);
    }

    private Election saveElectionSafely(Election election) {
        try {
            return electionRepository.save(election);
        } catch (DataIntegrityViolationException e) {
            log.error("Data integrity violation while saving election: {}", e.getMessage());
            throw new ValidationException("Election data violates integrity constraints");
>>>>>>> 6b44b08 (updated features)
        }
    }
}