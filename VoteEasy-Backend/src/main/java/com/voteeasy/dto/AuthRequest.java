
package com.voteeasy.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AuthRequest {
<<<<<<< HEAD
    @NotBlank
    private String username;
    
    @NotBlank
=======
    @NotBlank(message = "Username is required")
    private String username;
    
    @NotBlank(message = "Password is required")
>>>>>>> 6b44b08 (updated features)
    private String password;
}