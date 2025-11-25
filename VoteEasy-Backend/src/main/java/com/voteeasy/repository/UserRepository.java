
package com.voteeasy.repository;

import com.voteeasy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
<<<<<<< HEAD
=======
    boolean existsByEmail(String email);
>>>>>>> 6b44b08 (updated features)
}