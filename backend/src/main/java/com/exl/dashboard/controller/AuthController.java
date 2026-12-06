package com.exl.dashboard.controller;

import com.exl.dashboard.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final JwtUtil jwtUtil;

    public AuthController(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> creds) {
        String email = creds.get("email");
        String password = creds.get("password");

        if ("manager@exl.com".equals(email) && "manager123".equals(password)) {
            String token = jwtUtil.generateToken(email, "MANAGER");
            return ResponseEntity.ok(Map.of("token", token, "name", "EXL Manager", "email", email, "role", "MANAGER"));
        }
        if ("employee@exl.com".equals(email) && "emp123".equals(password)) {
            String token = jwtUtil.generateToken(email, "EMPLOYEE");
            return ResponseEntity.ok(Map.of("token", token, "name", "EXL Employee", "email", email, "role", "EMPLOYEE"));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }
}