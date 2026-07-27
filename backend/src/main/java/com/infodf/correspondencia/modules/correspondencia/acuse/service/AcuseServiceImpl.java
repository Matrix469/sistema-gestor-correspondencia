package com.infodf.correspondencia.modules.correspondencia.acuse.service;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.EntregaAcuseAreaRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcusePendienteResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.EntregaAcuseAreaResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.mapper.AcuseMapper;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.EntregaAcuseArea;
import com.infodf.correspondencia.modules.correspondencia.acuse.repository.AcuseRepository;
import com.infodf.correspondencia.modules.correspondencia.acuse.repository.EntregaAcuseAreaRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.SalidaRepository;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import com.infodf.correspondencia.shared.security.UsuarioAutenticadoResolver;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class AcuseServiceImpl implements AcuseService {

    private static final Set<String> ESTADOS_DESPACHADA = Set.of("EN_RUTA", "ENTREGADO");

    private final AcuseRepository acuseRepository;
    private final EntregaAcuseAreaRepository entregaAcuseAreaRepository;
    private final SalidaRepository salidaRepository;
    private final UsuarioAutenticadoResolver usuarioAutenticadoResolver;

    public AcuseServiceImpl(AcuseRepository acuseRepository, EntregaAcuseAreaRepository entregaAcuseAreaRepository,
                            SalidaRepository salidaRepository, UsuarioAutenticadoResolver usuarioAutenticadoResolver) {
        this.acuseRepository = acuseRepository;
        this.entregaAcuseAreaRepository = entregaAcuseAreaRepository;
        this.salidaRepository = salidaRepository;
        this.usuarioAutenticadoResolver = usuarioAutenticadoResolver;
    }

    /** HU12 — Registrar acuse de recibo (transición EN_RUTA/ENTREGADO → ACUSE_RECIBIDO). */
    @Override
    public AcuseStatusResponse recibir(RecibirAcuseRequest request) {
        CorrespondenciaSalida salida = salidaRepository.findById(request.getCorrespondenciaSalidaId())
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de salida",
                        request.getCorrespondenciaSalidaId()));

        if ("ACUSE_RECIBIDO".equals(salida.getEstado())) {
            throw new BusinessException("Ya existe un acuse registrado para esta correspondencia.");
        }
        if (!ESTADOS_DESPACHADA.contains(salida.getEstado())) {
            throw new BusinessException("La correspondencia debe estar en ruta o entregada para recibir el acuse.");
        }

        AcuseRecibo acuse = AcuseMapper.toEntity(request);
        acuse.setCorrespondenciaSalida(salida);
        acuse.setUsuarioRegistroId(usuarioAutenticadoResolver.getId());

        salida.setEstado("ACUSE_RECIBIDO");
        salidaRepository.save(salida);

        return AcuseMapper.toResponse(acuseRepository.save(acuse));
    }

    /** HU12 (Paso 7) — Entregar el acuse al área remitente (transición ACUSE_RECIBIDO → CICLO_CERRADO). */
    @Override
    public EntregaAcuseAreaResponse registrarEntregaArea(Long acuseId, EntregaAcuseAreaRequest request) {
        AcuseRecibo acuse = acuseRepository.findById(acuseId)
                .orElseThrow(() -> new ResourceNotFoundException("Acuse", acuseId));

        CorrespondenciaSalida salida = acuse.getCorrespondenciaSalida();
        if (salida == null) {
            throw new BusinessException("El acuse no tiene correspondencia de salida asociada.");
        }
        if ("CICLO_CERRADO".equals(salida.getEstado())) {
            throw new BusinessException("Ya se registró la entrega al área para este acuse.");
        }
        if (!"ACUSE_RECIBIDO".equals(salida.getEstado())) {
            throw new BusinessException("La correspondencia debe tener acuse registrado para entregarlo al área.");
        }

        EntregaAcuseArea entrega = AcuseMapper.toEntity(request);
        entrega.setAcuse(acuse);
        entrega.setAreaRemitenteUsuarioId(usuarioAutenticadoResolver.getId());
        entrega.setFechaEntrega(LocalDateTime.now());

        salida.setEstado("CICLO_CERRADO");
        salidaRepository.save(salida);

        return AcuseMapper.toResponse(entregaAcuseAreaRepository.save(entrega), salida);
    }

    /** HU13 — Acuses pendientes de entregar al área (salida en ACUSE_RECIBIDO). */
    @Override
    @Transactional(readOnly = true)
    public List<AcusePendienteResponse> pendientesEntrega() {
        return acuseRepository.findPendientesEntrega().stream()
                .map(a -> {
                    CorrespondenciaSalida s = a.getCorrespondenciaSalida();
                    return AcusePendienteResponse.builder()
                            .acuseId(a.getId())
                            .numeroControl(s != null ? s.getNumeroControl() : null)
                            .destinatarioNombre(s != null ? s.getDestinatarioNombre() : null)
                            .areaRemitenteNombre(s != null && s.getAreaRemitente() != null
                                    ? s.getAreaRemitente().getNombre() : null)
                            .fechaRecepcionAcuse(a.getFechaRecepcionAcuse())
                            .build();
                })
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AcuseStatusResponse obtenerPorId(Long id) {
        return acuseRepository.findById(id)
                .map(AcuseMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Acuse", id));
    }
}
