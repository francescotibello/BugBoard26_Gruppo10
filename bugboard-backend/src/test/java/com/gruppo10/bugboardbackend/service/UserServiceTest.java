package com.gruppo10.bugboardbackend.service;

import com.gruppo10.bugboardbackend.model.Role;
import com.gruppo10.bugboardbackend.model.User;
import com.gruppo10.bugboardbackend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.AdditionalAnswers.returnsFirstArg;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// Test unitari di UserService.createUser (Requisito 1).
// Classi di equivalenza:
//   - chiamante nullo o NON admin         -> SecurityException, nessun accesso al DB
//   - campi obbligatori nulli o vuoti     -> IllegalArgumentException, nessun accesso al DB
//   - prefisso email con formato/dominio errato -> IllegalArgumentException, nessun accesso al DB
//   - chiamante admin, email già in uso   -> IllegalArgumentException, nessun salvataggio
//   - chiamante admin, prefisso valido    -> email composta con @bugboard.com e password cifrata
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void createUser_whenCallerIsNotAdmin_throwsSecurityException() {
        User normalUser = user(Role.USER, "utente@bugboard.com");

        assertThrows(SecurityException.class, () ->
                userService.createUser("Mario", "mario.rossi", "password123", Role.USER, normalUser));

        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    void createUser_whenEmailAlreadyInUse_throwsIllegalArgumentException() {
        User admin = user(Role.ADMIN, "admin@bugboard.com");
        when(userRepository.findByEmail("mario.rossi@bugboard.com"))
                .thenReturn(Optional.of(user(Role.USER, "mario.rossi@bugboard.com")));

        assertThrows(IllegalArgumentException.class, () ->
                userService.createUser("Mario", "mario.rossi", "password123", Role.USER, admin));

        verify(userRepository, never()).save(any(User.class));
    }

    @ParameterizedTest
    @EnumSource(Role.class)
    void createUser_whenCallerIsAdminAndEmailPrefixIsFree_appendsDomainAndEncodesPassword(Role requestedRole) {
        User admin = user(Role.ADMIN, "admin@bugboard.com");
        when(userRepository.findByEmail("nuovo.utente1@bugboard.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("password123")).thenReturn("PASSWORD_CIFRATA");
        when(userRepository.save(any(User.class))).then(returnsFirstArg());

        User created = userService.createUser("Nuovo", "  Nuovo.Utente1  ", "password123", requestedRole, admin);

        ArgumentCaptor<User> savedUser = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(savedUser.capture());
        assertEquals("nuovo.utente1@bugboard.com", savedUser.getValue().getEmail());
        assertEquals(requestedRole, savedUser.getValue().getRole());
        assertEquals("PASSWORD_CIFRATA", savedUser.getValue().getPassword());
        assertNotEquals("password123", savedUser.getValue().getPassword());
        assertEquals(requestedRole, created.getRole());
    }

    @Test
    void createUser_whenEmailAlreadyContainsCompanyDomain_doesNotDuplicateDomain() {
        User admin = user(Role.ADMIN, "admin@bugboard.com");
        when(userRepository.findByEmail("luigi.verdi@bugboard.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("password123")).thenReturn("PASSWORD_CIFRATA");
        when(userRepository.save(any(User.class))).then(returnsFirstArg());

        User created = userService.createUser("Luigi", "Luigi.Verdi@bugboard.com", "password123", Role.USER, admin);

        assertEquals("luigi.verdi@bugboard.com", created.getEmail());
    }

    @ParameterizedTest
    @ValueSource(strings = {"mario@gmail.com", "mario rossi", ".mario", "mario.", "mario..rossi", "@bugboard.com"})
    void createUser_whenEmailPrefixIsInvalid_throwsIllegalArgumentException(String invalidEmail) {
        User admin = user(Role.ADMIN, "admin@bugboard.com");

        assertThrows(IllegalArgumentException.class, () ->
                userService.createUser("Mario", invalidEmail, "password123", Role.USER, admin));

        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    void createUser_whenRequiredFieldsAreBlankOrNull_throwsIllegalArgumentException() {
        User admin = user(Role.ADMIN, "admin@bugboard.com");

        assertThrows(IllegalArgumentException.class, () ->
                userService.createUser("", "mario", "password123", Role.USER, admin));
        assertThrows(IllegalArgumentException.class, () ->
                userService.createUser("Mario", "   ", "password123", Role.USER, admin));
        assertThrows(IllegalArgumentException.class, () ->
                userService.createUser("Mario", "mario", "", Role.USER, admin));
        assertThrows(IllegalArgumentException.class, () ->
                userService.createUser("Mario", "mario", "password123", null, admin));

        verifyNoInteractions(userRepository, passwordEncoder);
    }

    private User user(Role role, String email) {
        return User.builder()
                .id(1L)
                .name("Test")
                .email(email)
                .password("hash")
                .role(role)
                .build();
    }
}