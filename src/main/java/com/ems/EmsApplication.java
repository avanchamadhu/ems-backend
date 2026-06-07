package com.ems;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class EmsApplication {

    public static void main(String[] args) {
        SpringApplication.run(EmsApplication.class, args);
        System.out.println("============================================");
        System.out.println("  EMS Backend Started Successfully!");
        System.out.println("  API:     http://localhost:8080/api");
        System.out.println("  Swagger: http://localhost:8080/swagger-ui.html");
        System.out.println("============================================");
    }
}
