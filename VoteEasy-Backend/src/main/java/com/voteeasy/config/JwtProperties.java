<<<<<<< HEAD
=======

>>>>>>> 6b44b08 (updated features)
package com.voteeasy.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
<<<<<<< HEAD

=======
>>>>>>> 6b44b08 (updated features)
import lombok.Data;

@Component
@ConfigurationProperties(prefix = "jwt")
@Data
public class JwtProperties {
    private String secret;
    private long expiration;
}