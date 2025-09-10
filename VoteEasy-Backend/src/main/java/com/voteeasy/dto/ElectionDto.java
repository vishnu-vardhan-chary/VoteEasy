
package com.voteeasy.dto;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ElectionDto {
    private Long id;
    
    @NotBlank
    private String title;
    
    private String description;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private List<CandidateDto> candidates;
}