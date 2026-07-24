package com.infodf.correspondencia.modules.correspondencia.devolucion.service;

import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request.DevolucionRequest;
import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response.DevolucionResponse;
import com.infodf.correspondencia.modules.correspondencia.devolucion.mapper.DevolucionMapper;
import com.infodf.correspondencia.modules.correspondencia.devolucion.model.Devolucion;
import com.infodf.correspondencia.modules.correspondencia.devolucion.repository.DevolucionRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.SalidaRepository;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import com.infodf.correspondencia.shared.security.UsuarioAutenticadoResolver;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
@Transactional
public class DevolucionServiceImpl implements DevolucionService {

    private static final Set<String> MOTIVOS_VALIDOS = Set.of(
            "DESTINATARIO_AUSENTE", "DIRECCION_INCORRECTA", "RECHAZADO", "NO_LOCALIZADO", "OTRO");
    private static final Set<String> ESTADOS_DESPACHADA = Set.of("EN_RUTA", "ENTREGADO");

    private final DevolucionRepository devolucionRepository;
    private final SalidaRepository salidaRepository;
    private final UsuarioAutenticadoResolver usuarioAutenticadoResolver;

    public DevolucionServiceImpl(DevolucionRepository devolucionRepository, SalidaRepository salidaRepository,
                                 UsuarioAutenticadoResolver usuarioAutenticadoResolver) {
        this.devolucionRepository = devolucionRepository;
        this.salidaRepository = salidaRepository;
        this.usuarioAutenticadoResolver = usuarioAutenticadoResolver;
    }

    /** HU13 — Registrar devolución / no entrega (transición EN_RUTA/ENTREGADO → NO_ENTREGADO). */
    @Override
    public DevolucionResponse registrar(DevolucionRequest request) {
        if (!MOTIVOS_VALIDOS.contains(request.getMotivo())) {
            throw new BusinessException("Motivo inválido. Valores permitidos: DESTINATARIO_AUSENTE, "
                    + "DIRECCION_INCORRECTA, RECHAZADO, NO_LOCALIZADO, OTRO.");
        }

        CorrespondenciaSalida salida = salidaRepository.findById(request.getCorrespondenciaSalidaId())
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de salida",
                        request.getCorrespondenciaSalidaId()));

        if ("NO_ENTREGADO".equals(salida.getEstado())) {
            throw new BusinessException("Esta correspondencia ya está marcada como no entregada.");
        }
        if (!ESTADOS_DESPACHADA.contains(salida.getEstado())) {
            throw new BusinessException("La correspondencia debe estar en ruta o entregada para registrar una devolución.");
        }

        Devolucion devolucion = DevolucionMapper.toEntity(request);
        devolucion.setCorrespondenciaSalida(salida);
        devolucion.setUsuarioRegistroId(usuarioAutenticadoResolver.getId());

        salida.setEstado("NO_ENTREGADO");
        salidaRepository.save(salida);

        return DevolucionMapper.toResponse(devolucionRepository.save(devolucion));
    }

    @Override
    @Transactional(readOnly = true)
    public DevolucionResponse obtenerPorId(Long id) {
        return devolucionRepository.findById(id)
                .map(DevolucionMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Devolucion", id));
    }
}
