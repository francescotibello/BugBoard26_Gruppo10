package com.gruppo10.bugboardbackend.service;

import com.gruppo10.bugboardbackend.model.Role;
import com.gruppo10.bugboardbackend.model.User;
import com.gruppo10.bugboardbackend.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    public static final String EMAIL_DOMAIN = "@bugboard.com";
    private static final String LOCAL_PART_PATTERN = "^[a-z0-9]+([._-][a-z0-9]+)*$";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Requisito 1: Account da amministratore già attivo all'avvio del sistema
    @PostConstruct
    public void initDefaultAdmin() {
        String defaultAdminEmail = "admin" + EMAIL_DOMAIN;
        if (userRepository.findByEmail(defaultAdminEmail).isEmpty()) {
            User defaultAdmin = User.builder()
                    .name("Amministratore di Sistema")
                    .email(defaultAdminEmail)
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(defaultAdmin);
        }
    }

    // Requisito 1: Un amministratore può creare ulteriori utenze (normali o di amministrazione)
    @Transactional
    public User createUser(String name, String email, String rawPassword, Role role, User currentUser) {
        if (currentUser == null || currentUser.getRole() != Role.ADMIN) {
            throw new SecurityException("Operazione negata: solo gli amministratori possono creare nuove utenze.");
        }

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Il nome è obbligatorio.");
        }
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Lo username email è obbligatorio.");
        }
        if (rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalArgumentException("La password è obbligatoria.");
        }
        if (role == null) {
            throw new IllegalArgumentException("Il ruolo è obbligatorio (USER o ADMIN).");
        }

        String normalizedEmail = normalizeCompanyEmail(email);

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new IllegalArgumentException("Errore: Email già in uso.");
        }

        User newUser = User.builder()
                .name(name.trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(rawPassword))
                .role(role)
                .build();

        return userRepository.save(newUser);
    }

    private String normalizeCompanyEmail(String rawEmail) {
        String localPart = rawEmail.trim().toLowerCase();
        if (localPart.endsWith(EMAIL_DOMAIN)) {
            localPart = localPart.substring(0, localPart.length() - EMAIL_DOMAIN.length());
        }
        if (localPart.contains("@") || !localPart.matches(LOCAL_PART_PATTERN)) {
            throw new IllegalArgumentException(
                    "Inserisci solo la parte iniziale dell'email (lettere, numeri, punti, trattini o underscore), senza altri domini."
            );
        }
        return localPart + EMAIL_DOMAIN;
    }
}