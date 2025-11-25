
package com.voteeasy.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VoteDto {
<<<<<<< HEAD
    @NotNull
    private Long electionId;
    
    @NotNull
=======
    @NotNull(message = "Election ID is required")
    private Long electionId;
    
    @NotNull(message = "Candidate ID is required")
>>>>>>> 6b44b08 (updated features)
    private Long candidateId;
}