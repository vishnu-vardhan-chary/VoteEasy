package com.voteeasy.entity;

import java.time.LocalDateTime;
<<<<<<< HEAD
import java.util.List;

=======
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

>>>>>>> 6b44b08 (updated features)
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
<<<<<<< HEAD
import jakarta.persistence.Table;
=======
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
>>>>>>> 6b44b08 (updated features)
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

<<<<<<< HEAD
@Entity
@Table(name = "elections")
=======
/**
 * Entity class representing an Election in the voting system.
 * 
 * @author VoteEasy Team
 * @version 1.0
 */
@Entity
@Table(
    name = "elections",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "election_title", 
            columnNames = {"title"}
        )
    }
)
>>>>>>> 6b44b08 (updated features)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Election {
<<<<<<< HEAD
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    private String description;
    
    @Enumerated(EnumType.STRING)
    private ElectionStatus status;
    
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createdAt;
    
    @OneToMany(mappedBy = "election", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Candidate> candidates;
    
    @OneToMany(mappedBy = "election", cascade = CascadeType.ALL)
    @JsonIgnore // Break circular reference
    private List<Vote> votes;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
=======

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "description", length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private ElectionStatus status = ElectionStatus.UPCOMING;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalDateTime endTime;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(
        mappedBy = "election",
        cascade = CascadeType.ALL,
        fetch = FetchType.LAZY,
        orphanRemoval = true
    )
    @Builder.Default
    private List<Candidate> candidates = new ArrayList<>();

    @OneToMany(
        mappedBy = "election",
        cascade = CascadeType.ALL,
        fetch = FetchType.LAZY
    )
    @Builder.Default
    @JsonIgnore
    private List<Vote> votes = new ArrayList<>();

    /**
     * REAL-TIME status calculation - always returns current status
     * This fixes the stale status issue
     */
    public ElectionStatus getStatus() {
        return calculateCurrentStatus();
    }

    @PrePersist
    protected void onCreate() {
        calculateAndSetStatus();
    }

    @PreUpdate
    protected void onUpdate() {
        calculateAndSetStatus();
    }

    /**
     * Calculates current status based on system time
     */
    private ElectionStatus calculateCurrentStatus() {
        if (startTime == null || endTime == null) {
            return ElectionStatus.UPCOMING;
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(startTime)) {
            return ElectionStatus.UPCOMING;
        } else if (now.isAfter(endTime)) {
            return ElectionStatus.COMPLETED;
        } else {
            return ElectionStatus.ONGOING;
        }
    }

    /**
     * Updates the stored status based on current calculation
     */
    private void calculateAndSetStatus() {
        this.status = calculateCurrentStatus();
    }

    /**
     * Business method to check if election is currently active
     */
    @JsonIgnore
    public boolean isActive() {
        return getStatus() == ElectionStatus.ONGOING;
    }
    
    /**
     * Check if the election has ended based on current time
     */
    @JsonIgnore
    public boolean hasEnded() {
        if (endTime == null) {
            return false;
        }
        return LocalDateTime.now().isAfter(endTime);
    }
    
    /**
     * Check if election is upcoming
     */
    @JsonIgnore
    public boolean isUpcoming() {
        if (startTime == null) {
            return false;
        }
        return LocalDateTime.now().isBefore(startTime);
    }
    

    /**
     * Business method to check if election can be modified
     */
    @JsonIgnore
    public boolean isModifiable() {
        return getStatus() == ElectionStatus.UPCOMING;
    }

>>>>>>> 6b44b08 (updated features)
    public enum ElectionStatus {
        UPCOMING, ONGOING, COMPLETED
    }
}