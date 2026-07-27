package com.infodf.correspondencia.modules.auth.mapper;

import com.infodf.correspondencia.modules.auth.dto.response.RolResponse;
import com.infodf.correspondencia.modules.auth.dto.response.UserResponse;
import com.infodf.correspondencia.modules.auth.model.User;
import com.infodf.correspondencia.modules.catalogo.dto.response.AreaResponse;
import com.infodf.correspondencia.modules.catalogo.mapper.AreaMapper;

import java.util.Collections;
import java.util.List;

public class UserMapper {

    public static UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }
        List<RolResponse> roles = user.getUserRoles() == null
                ? Collections.emptyList()
                : user.getUserRoles().stream()
                        .filter(ur -> ur.getRole() != null)
                        .map(ur -> RolResponse.builder()
                                .codigo(ur.getRole().getName().name())
                                .descripcion(ur.getRole().getName().getDescripcion())
                                .assignedAt(ur.getAssignedAt() == null ? null : ur.getAssignedAt().toString())
                                .assignedById(ur.getAssignedById())
                                .build())
                        .toList();

        List<AreaResponse> areas = user.getUserAreas() == null
                ? Collections.emptyList()
                : user.getUserAreas().stream()
                        .filter(ua -> ua.getArea() != null)
                        .map(ua -> AreaMapper.toResponse(ua.getArea()))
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
                .areas(areas)
                .build();
    }
}
