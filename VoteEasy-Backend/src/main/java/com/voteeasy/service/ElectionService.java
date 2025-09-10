
package com.voteeasy.service;

import com.voteeasy.dto.ElectionDto;
import com.voteeasy.entity.Candidate;
import com.voteeasy.entity.Election;
import com.voteeasy.repository.ElectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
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
    }

    public List<Election> getOngoingElections() {
        return electionRepository.findOngoingElections(LocalDateTime.now());
    }

    public List<Election> getCompletedElections() {
        return electionRepository.findCompletedElections(LocalDateTime.now());
    }

    public Election getElectionById(Long id) {
        return electionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Election not found"));
    }

    @Transactional
    public void deleteElection(Long id) {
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
        }
    }
}