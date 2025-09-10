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