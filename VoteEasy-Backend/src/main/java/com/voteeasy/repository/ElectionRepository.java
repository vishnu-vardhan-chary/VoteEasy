<<<<<<< HEAD

=======
>>>>>>> 6b44b08 (updated features)
package com.voteeasy.repository;

import com.voteeasy.entity.Election;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
<<<<<<< HEAD
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ElectionRepository extends JpaRepository<Election, Long> {
    List<Election> findByStatus(Election.ElectionStatus status);
    
    @Query("SELECT e FROM Election e WHERE e.startTime <= :now AND e.endTime >= :now")
    List<Election> findOngoingElections(LocalDateTime now);
    
    @Query("SELECT e FROM Election e WHERE e.endTime < :now")
    List<Election> findCompletedElections(LocalDateTime now);
=======
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ElectionRepository extends JpaRepository<Election, Long> {
    
    // Duplicate prevention
    boolean existsByTitleIgnoreCase(String title);
    boolean existsByTitleIgnoreCaseAndIdNot(String title, Long id);
    
    // Real-time status queries
    @Query("SELECT e FROM Election e WHERE e.startTime <= :now AND e.endTime >= :now")
    List<Election> findOngoingElections(@Param("now") LocalDateTime now);
    
    @Query("SELECT e FROM Election e WHERE e.endTime < :now")
    List<Election> findCompletedElections(@Param("now") LocalDateTime now);
    
    @Query("SELECT e FROM Election e WHERE e.startTime > :now")
    List<Election> findUpcomingElections(@Param("now") LocalDateTime now);
    
    // Efficient fetching with candidates
    @Query("SELECT DISTINCT e FROM Election e LEFT JOIN FETCH e.candidates WHERE e.id = :id")
    Optional<Election> findByIdWithCandidates(@Param("id") Long id);
    
    List<Election> findAllByOrderByStartTimeDesc();

     
     @Query("SELECT DISTINCT e FROM Election e " +
            "LEFT JOIN FETCH e.votes " +
            "WHERE e.id = :id")
     Optional<Election> findByIdWithVotes(@Param("id") Long id);
     
     @Query("SELECT COUNT(v) FROM Vote v WHERE v.election.id = :electionId")
     Long countVotesByElectionId(@Param("electionId") Long electionId);
     
     @Query("SELECT COUNT(v) FROM Vote v WHERE v.candidate.id = :candidateId")
     Long countVotesByCandidateId(@Param("candidateId") Long candidateId);
>>>>>>> 6b44b08 (updated features)
}