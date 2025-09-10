package com.voteeasy;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
public class VoteEasyApplication {

	public static void main(String[] args) {
		SpringApplication.run(VoteEasyApplication.class, args);
	}

}
