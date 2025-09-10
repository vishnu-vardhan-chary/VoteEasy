
package com.voteeasy.repository;

import com.voteeasy.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    Optional<Vote> findByVoterIdAndElectionId(Long voterId, Long electionId);
    boolean existsByVoterIdAndElectionId(Long voterId, Long electionId);
    long countByElectionId(Long electionId);
    long countByCandidateId(Long candidateId);
}