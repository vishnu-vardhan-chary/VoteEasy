package com.voteeasy.dto;

import com.voteeasy.entity.Election;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class ElectionResultsDto {
    private Long electionId;
    private String electionTitle;
    private String electionDescription;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private LocalDateTime generatedAt;
    private int totalVotes;
    private List<CandidateResultDto> candidateResults;
    
    @Data
    public static class CandidateResultDto {
        private String candidateName;
        private String candidateDescription;
        private int voteCount;
        private double votePercentage;
    }
    
    /**
     * FIXED: Calculate total votes from candidates instead of election.votes
     */
    public static ElectionResultsDto fromElection(Election election) {
        ElectionResultsDto dto = new ElectionResultsDto();
        dto.setElectionId(election.getId());
        dto.setElectionTitle(election.getTitle());
        dto.setElectionDescription(election.getDescription());
        dto.setStartTime(election.getStartTime());
        dto.setEndTime(election.getEndTime());
        dto.setStatus(election.getStatus().name());
        dto.setGeneratedAt(LocalDateTime.now());
        
        // Calculate total votes from candidates
        int totalVotes = election.getCandidates().stream()
                .mapToInt(candidate -> candidate.getVoteCount() != null ? candidate.getVoteCount() : 0)
                .sum();
        dto.setTotalVotes(totalVotes);
        
        // Calculate candidate results with percentages
        List<CandidateResultDto> candidateResults = election.getCandidates().stream()
                .map(candidate -> {
                    CandidateResultDto candidateDto = new CandidateResultDto();
                    candidateDto.setCandidateName(candidate.getName());
                    candidateDto.setCandidateDescription(candidate.getDescription());
                    
                    int candidateVotes = candidate.getVoteCount() != null ? candidate.getVoteCount() : 0;
                    candidateDto.setVoteCount(candidateVotes);
                    
                    double percentage = (totalVotes > 0) ? 
                        (candidateVotes * 100.0) / totalVotes : 0;
                    candidateDto.setVotePercentage(Math.round(percentage * 100.0) / 100.0);
                    
                    return candidateDto;
                })
                .collect(Collectors.toList());
        
        dto.setCandidateResults(candidateResults);
        return dto;
    }
}