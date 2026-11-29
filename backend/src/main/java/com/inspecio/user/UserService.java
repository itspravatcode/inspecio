package com.inspecio.user;

import com.inspecio.common.ApiException;
import com.inspecio.storage.StorageService;
import com.inspecio.user.UserDtos.ChangePasswordRequest;
import com.inspecio.user.UserDtos.UpdateProfileRequest;
import com.inspecio.user.UserDtos.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final StorageService storage;

    public UserService(UserRepository users, PasswordEncoder passwordEncoder, StorageService storage) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.storage = storage;
    }

    /** Loads the acting user. Deactivated accounts are rejected on every request, not just at login. */
    @Transactional(readOnly = true)
    public User require(Long id) {
        User user = users.findById(id).orElseThrow(() -> ApiException.unauthorized("Your account no longer exists"));
        if (!user.isActive()) {
            throw ApiException.forbidden("This account has been deactivated");
        }
        return user;
    }

    @Transactional(readOnly = true)
    public UserResponse profile(Long id) {
        return UserResponse.from(require(id));
    }

    @Transactional
    public UserResponse updateProfile(Long id, UpdateProfileRequest request) {
        User user = require(id);
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone().trim());
        user.setAddress(request.address().trim());
        return UserResponse.from(user);
    }

    @Transactional
    public void changePassword(Long id, ChangePasswordRequest request) {
        User user = require(id);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    @Transactional
    public UserResponse updatePhoto(Long id, MultipartFile photo) {
        User user = require(id);
        user.setPhotoUrl(storage.storeImage(photo, "avatars"));
        return UserResponse.from(user);
    }
}
