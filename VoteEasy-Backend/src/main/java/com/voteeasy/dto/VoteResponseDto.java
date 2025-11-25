
package com.voteeasy.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class VoteResponseDto {
    private Long id;
    private Long electionId;
    private String electionTitle;
    private Long candidateId;
    private String candidateName;
    private LocalDateTime votedAt;

    public static VoteResponseDto fromVote(com.voteeasy.entity.Vote vote) {
        VoteResponseDto dto = new VoteResponseDto();
        dto.setId(vote.getId());
        dto.setElectionId(vote.getElection().getId());
        dto.setElectionTitle(vote.getElection().getTitle());
        dto.setCandidateId(vote.getCandidate().getId());
        dto.setCandidateName(vote.getCandidate().getName());
        dto.setVotedAt(vote.getVotedAt());
        return dto;
    }
}