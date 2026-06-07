package com.ems.dto;

import com.ems.entity.User;

public class LoginResponse {

    private Long userId;
    private String username;
    private String email;
    private User.Role role;
    private String message;

    public LoginResponse() {}

    public LoginResponse(Long userId, String username, String email, User.Role role, String message) {
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
        this.message = message;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public User.Role getRole() { return role; }
    public void setRole(User.Role role) { this.role = role; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
