
package com.voteeasy.dto;

import com.voteeasy.entity.User;
import com.voteeasy.entity.Vote;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class UserProfileDto {
    
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String displayName;
    private String role;
    private String profilePictureUrl;
    private LocalDateTime createdAt;
    private List<UserVoteDto> votes;
    
    public static UserProfileDto fromUser(User user) {
        UserProfileDto dto = new UserProfileDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setDisplayName(user.getDisplayName());
        dto.setRole(user.getRole().name());
        dto.setProfilePictureUrl(user.getSafeProfilePictureUrl());
        dto.setCreatedAt(user.getCreatedAt());
        
        if (user.getVotes() != null) {
            dto.setVotes(user.getVotes().stream()
                .map(UserVoteDto::fromVote)
                .collect(Collectors.toList()));
        }
        
        return dto;
    }
}

@Data
class UserVoteDto {
    private Long electionId;
    private String electionTitle;
    private String candidateName;
    private LocalDateTime votedAt;
    
    public static UserVoteDto fromVote(Vote vote) {
        UserVoteDto dto = new UserVoteDto();
        dto.setElectionId(vote.getElection().getId());
        dto.setElectionTitle(vote.getElection().getTitle());
        dto.setCandidateName(vote.getCandidate().getName());
        dto.setVotedAt(vote.getVotedAt());
        return dto;
    }
}