package com.infodf.correspondencia.modules.auth.mapper;

import com.infodf.correspondencia.modules.auth.dto.response.RolResponse;
import com.infodf.correspondencia.modules.auth.dto.response.UserResponse;
import com.infodf.correspondencia.modules.auth.model.User;

import java.util.Collections;
import java.util.List;

public class UserMapper {

    public static UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }
        List<RolResponse> roles = user.getRoles() == null
                ? Collections.emptyList()
                : user.getRoles().stream()
                        .map(r -> RolResponse.builder()
                                .codigo(r.getName().name())
                                .descripcion(r.getName().getDescripcion())
                                .build())
                        .toList();

        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .nombreCompleto(user.getNombreCompleto())
                .status(user.getStatus() == null ? null : user.getStatus().name())
                .roles(roles)
                .build();
    }
}
