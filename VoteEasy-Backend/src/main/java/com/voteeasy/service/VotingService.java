<<<<<<< HEAD
package com.voteeasy.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.voteeasy.entity.Candidate;
import com.voteeasy.entity.Election;
import com.voteeasy.entity.User;
import com.voteeasy.entity.Vote;
import com.voteeasy.repository.CandidateRepository;
import com.voteeasy.repository.VoteRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
=======

package com.voteeasy.service;

import com.voteeasy.entity.*;
import com.voteeasy.exceptions.DuplicateVoteException;
import com.voteeasy.exceptions.ResourceNotFoundException;
import com.voteeasy.exceptions.ValidationException;
import com.voteeasy.repository.CandidateRepository;
import com.voteeasy.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
>>>>>>> 6b44b08 (updated features)

@Service
@RequiredArgsConstructor
@Slf4j
public class VotingService {
    private final VoteRepository voteRepository;
    private final CandidateRepository candidateRepository;
    private final ElectionService electionService;

    @Transactional
    public Vote castVote(User voter, Long electionId, Long candidateId) {
        log.info("Casting vote: voterId={}, electionId={}, candidateId={}", 
<<<<<<< HEAD
                 voter != null ? voter.getId() : "null", electionId, candidateId);
        
        // Check if voter is null
        if (voter == null) {
            throw new RuntimeException("User not authenticated. Please login again.");
        }

        Election election = electionService.getElectionById(electionId);
        
        // Check if election is ongoing
        if (election.getStatus() != Election.ElectionStatus.ONGOING) {
            throw new RuntimeException("Election is not ongoing. Current status: " + election.getStatus());
        }

        // Check if user has already voted
        if (voteRepository.existsByVoterIdAndElectionId(voter.getId(), electionId)) {
            throw new RuntimeException("You have already voted in this election");
        }

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new RuntimeException("Candidate not found with ID: " + candidateId));

        // Check if candidate belongs to this election
        if (!candidate.getElection().getId().equals(electionId)) {
            throw new RuntimeException("Candidate does not belong to this election");
        }

        // Create vote
=======
                 voter.getId(), electionId, candidateId);

        Election election = electionService.getElectionById(electionId);
        
        if (election.getStatus() != Election.ElectionStatus.ONGOING) {
            throw new ValidationException("Election is not ongoing. Current status: " + election.getStatus());
        }

        if (voteRepository.existsByVoterIdAndElectionId(voter.getId(), electionId)) {
            throw new DuplicateVoteException("You have already voted in this election");
        }

        Candidate candidate = candidateRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate", "id", candidateId));

        if (!candidate.getElection().getId().equals(electionId)) {
            throw new ValidationException("Candidate does not belong to this election");
        }

>>>>>>> 6b44b08 (updated features)
        Vote vote = Vote.builder()
                .voter(voter)
                .election(election)
                .candidate(candidate)
                .build();

<<<<<<< HEAD
        // Update candidate vote count
=======
>>>>>>> 6b44b08 (updated features)
        candidate.setVoteCount(candidate.getVoteCount() + 1);
        candidateRepository.save(candidate);

        Vote savedVote = voteRepository.save(vote);
        log.info("Vote cast successfully: {}", savedVote.getId());
        return savedVote;
    }

    public boolean hasUserVoted(Long userId, Long electionId) {
        return voteRepository.existsByVoterIdAndElectionId(userId, electionId);
    }
}