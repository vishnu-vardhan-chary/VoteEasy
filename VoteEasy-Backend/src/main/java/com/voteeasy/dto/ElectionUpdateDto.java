
package com.voteeasy.dto;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ElectionUpdateDto {
    @Size(min = 5, max = 100, message = "Title must be between 5 and 100 characters")
    private String title;
    
    @Size(min = 10, max = 500, message = "Description must be between 10 and 500 characters")
    private String description;
    
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private List<CandidateDto> candidates;
}