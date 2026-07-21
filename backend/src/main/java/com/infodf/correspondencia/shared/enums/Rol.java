package com.infodf.correspondencia.shared.enums;

/**
 * Roles del sistema (RBAC). El valor coincide con la columna {@code roles.name} de la BD.
 * Un usuario puede tener varios roles a la vez (tabla {@code user_roles}).
 */
public enum Rol {
    R1("Administrador del Sistema"),
    R2("Coordinador de Archivos"),
    R3("Supervisor de Unidad de Correspondencia"),
    R4("Personal de Unidad de Correspondencia"),
    R5("Personal de Área");

    private final String descripcion;

    Rol(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getDescripcion() {
        return descripcion;
    }
}
