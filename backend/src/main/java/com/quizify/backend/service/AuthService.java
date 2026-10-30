package com.quizify.backend.service;

import com.quizify.backend.dto.AuthData;
import com.quizify.backend.dto.LoginRequest;
import com.quizify.backend.dto.RegisterRequest;
import com.quizify.backend.dto.UserResponse;
import com.quizify.backend.entity.User;
import com.quizify.backend.exception.InvalidCredentialsException;
import com.quizify.backend.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserService userService;
    private final UserRepository userRepository;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserService userService,
            UserRepository userRepository,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthData register(RegisterRequest request) {
        User user = userService.register(request);
        String token = jwtService.generateToken(user);
        return new AuthData(token, UserResponse.from(user));
    }

    public AuthData login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.password())
            );

            if (!authentication.isAuthenticated()) {
                throw new InvalidCredentialsException("Invalid email or password.");
            }
        } catch (BadCredentialsException exception) {
            throw new InvalidCredentialsException("Invalid email or password.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password."));

        String token = jwtService.generateToken(user);
        return new AuthData(token, UserResponse.from(user));
    }
}
