<<<<<<< HEAD
=======

>>>>>>> 6b44b08 (updated features)
package com.voteeasy.controller;

import java.util.HashMap;
import java.util.Map;

<<<<<<< HEAD
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
=======
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
>>>>>>> 6b44b08 (updated features)
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.voteeasy.config.JwtUtil;
import com.voteeasy.dto.AuthRequest;
import com.voteeasy.dto.UserRegistrationDto;
import com.voteeasy.entity.User;
<<<<<<< HEAD
=======
import com.voteeasy.exceptions.AuthenticationException;
import com.voteeasy.exceptions.CustomException;
>>>>>>> 6b44b08 (updated features)
import com.voteeasy.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
<<<<<<< HEAD
=======
import lombok.extern.slf4j.Slf4j;

>>>>>>> 6b44b08 (updated features)

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
<<<<<<< HEAD
=======
@Slf4j
>>>>>>> 6b44b08 (updated features)
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody UserRegistrationDto registrationDto) {
<<<<<<< HEAD
        User user = userService.registerUser(registrationDto);
        
        // Return user details without password
        Map<String, Object> response = new HashMap<>();
        response.put("message", "User registered successfully");
        response.put("user", Map.of(
            "id", user.getId(),
            "username", user.getUsername(),
            "email", user.getEmail(),
            "firstName", user.getFirstName(),
            "lastName", user.getLastName(),
            "role", user.getRole()
        ));
        
        return ResponseEntity.ok(response);
=======
        try {
            User user = userService.registerUser(registrationDto);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User registered successfully");
            response.put("user", Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "firstName", user.getFirstName(),
                "lastName", user.getLastName(),
                "role", user.getRole()
            ));
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception ex) {
            log.error("Registration failed: {}", ex.getMessage(), ex);
            throw new CustomException("Registration failed. Please try again.", 
                                    HttpStatus.INTERNAL_SERVER_ERROR, "REGISTRATION_FAILED");
        }
>>>>>>> 6b44b08 (updated features)
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest authRequest) {
<<<<<<< HEAD
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword())
        );

        final UserDetails userDetails = userDetailsService.loadUserByUsername(authRequest.getUsername());
        final String jwt = jwtUtil.generateToken(userDetails);

        Map<String, Object> response = new HashMap<>();
        response.put("token", jwt);
        response.put("user", Map.of(
            "username", userDetails.getUsername(),
            "role", userDetails.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "")
        ));
        
        return ResponseEntity.ok(response);
=======
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword())
            );

            final UserDetails userDetails = userDetailsService.loadUserByUsername(authRequest.getUsername());
            final String jwt = jwtUtil.generateToken(userDetails);

            // Get user details for response
            User user = userService.findByUsername(authRequest.getUsername());

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwt);
            response.put("user", Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "firstName", user.getFirstName(),
                "lastName", user.getLastName(),
                "role", user.getRole().name()
            ));
            
            return ResponseEntity.ok(response);
        } catch (BadCredentialsException ex) {
            throw new AuthenticationException("Invalid username or password");
        } catch (UsernameNotFoundException ex) {
            throw new AuthenticationException("User not found");
        } catch (Exception ex) {
            log.error("Login failed: {}", ex.getMessage(), ex);
            throw new CustomException("Login failed. Please try again.", 
                                    HttpStatus.INTERNAL_SERVER_ERROR, "LOGIN_FAILED");
        }
>>>>>>> 6b44b08 (updated features)
    }
}