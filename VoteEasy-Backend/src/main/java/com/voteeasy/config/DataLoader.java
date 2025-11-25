<<<<<<< HEAD
//
//package com.voteeasy.config;
//
//import org.springframework.boot.CommandLineRunner;
//import org.springframework.security.crypto.password.PasswordEncoder;
//import org.springframework.stereotype.Component;
//
//import com.voteeasy.entity.User;
//import com.voteeasy.repository.UserRepository;
//
//import lombok.RequiredArgsConstructor;
//
//@Component
//@RequiredArgsConstructor
//public class DataLoader implements CommandLineRunner {
//    private final UserRepository userRepository;
//   // private final ElectionRepository electionRepository;
//    private final PasswordEncoder passwordEncoder;
//
//    @Override
//    public void run(String... args) throws Exception {
//        // Create admin user
//        User admin = User.builder()
//                .username("admin")
//                .password(passwordEncoder.encode("admin123"))
//                .email("admin@voteeasy.com")
//                .firstName("Admin")
//                .lastName("User")
//                .role(User.UserRole.ADMIN)
//                .build();
//        userRepository.save(admin);
//
//        // Create sample election
////        Election election = Election.builder()
////                .title("Student Council Election")
////                .description("Election for student council representatives")
////                .startTime(LocalDateTime.now().minusDays(1))
////                .endTime(LocalDateTime.now().plusDays(7))
////                .status(Election.ElectionStatus.ONGOING)
////                .build();
////        electionRepository.save(election);
//    }
//}
=======

package com.voteeasy.config;

import com.voteeasy.entity.Election;
import com.voteeasy.entity.User;
import com.voteeasy.repository.ElectionRepository;
import com.voteeasy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {
    private final UserRepository userRepository;
    private final ElectionRepository electionRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create admin user only if it doesn't exist
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@voteeasy.com")
                    .firstName("Admin")
                    .lastName("User")
                    .role(User.UserRole.ADMIN)
                    .build();
            userRepository.save(admin);
            System.out.println("Admin user created");
        }

        // Create sample election only if no elections exist
        if (electionRepository.count() == 0) {
            Election election = Election.builder()
                    .title("Student Council Election 2025")
                    .description("Annual election for student council representatives")
                    .startTime(LocalDateTime.now().minusDays(1))
                    .endTime(LocalDateTime.now().plusDays(7))
                    .build();
            electionRepository.save(election);
            System.out.println("Sample election created");
        }
    }
}
>>>>>>> 6b44b08 (updated features)
