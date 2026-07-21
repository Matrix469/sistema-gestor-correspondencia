package com.infodf.correspondencia.modules.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class UserResponse {

    private Integer id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String nombreCompleto;   // derivado: firstName + " " + lastName
    private String status;           // ACTIVE | BLOCKED | INACTIVE
    private List<RolResponse> roles; // roles como objeto (no se filtra el enum interno)
}
