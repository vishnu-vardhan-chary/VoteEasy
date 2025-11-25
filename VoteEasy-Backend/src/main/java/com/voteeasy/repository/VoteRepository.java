
package com.voteeasy.repository;

import com.voteeasy.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
<<<<<<< HEAD
=======
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
>>>>>>> 6b44b08 (updated features)
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    Optional<Vote> findByVoterIdAndElectionId(Long voterId, Long electionId);
    boolean existsByVoterIdAndElectionId(Long voterId, Long electionId);
    long countByElectionId(Long electionId);
    long countByCandidateId(Long candidateId);
<<<<<<< HEAD
=======
    
    @Query("SELECT v FROM Vote v WHERE v.voter.id = :voterId AND v.election.id = :electionId")
    Optional<Vote> findVoteByVoterAndElection(@Param("voterId") Long voterId, @Param("electionId") Long electionId);
>>>>>>> 6b44b08 (updated features)
}