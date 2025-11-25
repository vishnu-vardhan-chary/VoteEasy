
package com.voteeasy.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CandidateDto {
    private Long id;
    
<<<<<<< HEAD
    @NotBlank
=======
    @NotBlank(message = "Candidate name is required")
>>>>>>> 6b44b08 (updated features)
    private String name;
    
    private String description;
    private Integer voteCount;
}