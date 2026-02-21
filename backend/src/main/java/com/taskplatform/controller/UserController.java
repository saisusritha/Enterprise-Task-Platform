package com.taskplatform.controller;

import com.taskplatform.dto.ApiResponse;
import com.taskplatform.dto.UserDto;
import com.taskplatform.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDto.UserResponse>> getCurrentUser(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(userService.getCurrentUser(auth.getName())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserDto.UserResponse>> updateProfile(
            @Valid @RequestBody UserDto.UpdateProfileRequest request, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated", userService.updateProfile(auth.getName(), request)));
    }

    @PatchMapping("/me/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody UserDto.ChangePasswordRequest request, Authentication auth) {
        userService.changePassword(auth.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", null));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<UserDto.UserResponse>>> searchUsers(@RequestParam String q) {
        return ResponseEntity.ok(ApiResponse.success(userService.searchUsers(q)));
    }
}
