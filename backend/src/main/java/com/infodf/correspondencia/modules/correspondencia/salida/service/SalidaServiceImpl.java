package com.infodf.correspondencia.modules.correspondencia.salida.service;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.catalogo.repository.AreaRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.AsignacionMensajeroRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroPaqueteriaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioPaqueteriaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioRutaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.ResumenSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.mapper.SalidaMapper;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.modules.correspondencia.salida.model.EnvioPaqueteria;
import com.infodf.correspondencia.modules.correspondencia.salida.model.EnvioRuta;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.EnvioPaqueteriaRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.EnvioRutaRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.SalidaRepository;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import com.infodf.correspondencia.shared.security.UsuarioAutenticadoResolver;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class SalidaServiceImpl implements SalidaService {

    private static final Set<String> VIAS_PAQUETERIA = Set.of("PAQUETERIA_PRIVADA", "CORREOS_MEXICO");

    private final SalidaRepository salidaRepository;
    private final AreaRepository areaRepository;
    private final EnvioRutaRepository envioRutaRepository;
    private final EnvioPaqueteriaRepository envioPaqueteriaRepository;
    private final UsuarioAutenticadoResolver usuarioAutenticadoResolver;

    @PersistenceContext
    private EntityManager entityManager;

    public SalidaServiceImpl(SalidaRepository salidaRepository, AreaRepository areaRepository,
                             EnvioRutaRepository envioRutaRepository,
                             EnvioPaqueteriaRepository envioPaqueteriaRepository,
                             UsuarioAutenticadoResolver usuarioAutenticadoResolver) {
        this.salidaRepository = salidaRepository;
        this.areaRepository = areaRepository;
        this.envioRutaRepository = envioRutaRepository;
        this.envioPaqueteriaRepository = envioPaqueteriaRepository;
        this.usuarioAutenticadoResolver = usuarioAutenticadoResolver;
    }

    @Override
    public RegistroSalidaResponse registrar(RegistroSalidaRequest request) {
        Area area = areaRepository.findById(request.getAreaRemitenteId())
                .orElseThrow(() -> new ResourceNotFoundException("Area", request.getAreaRemitenteId()));

        CorrespondenciaSalida salida = SalidaMapper.toEntity(request);
        salida.setAreaRemitente(area);
        salida.setUsuarioRegistroId(usuarioAutenticadoResolver.getId());

        CorrespondenciaSalida guardada = salidaRepository.save(salida);
        salidaRepository.flush(); // fuerza el INSERT → el trigger trg_folio_salida setea numero_control
        // refresh(): recarga desde la BD trayendo el numero_control que el trigger escribió.
        entityManager.refresh(guardada);
        return SalidaMapper.toResponse(guardada);
    }

    @Override
    @Transactional(readOnly = true)
    public RegistroSalidaResponse obtenerPorId(Long id) {
        return salidaRepository.findById(id)
                .map(SalidaMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de salida", id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalidaBandejaItemResponse> bandeja() {
        return salidaRepository.findAll().stream()
                .map(SalidaMapper::toBandejaItem)
                .toList();
    }

    /** HU06 — Resumen global de salida por estado (dashboard). */
    @Override
    @Transactional(readOnly = true)
    public ResumenSalidaResponse resumen() {
        Map<String, Long> porEstado = salidaRepository.contarPorEstado().stream()
                .collect(Collectors.toMap(r -> (String) r[0], r -> (Long) r[1]));
        long total = porEstado.values().stream().mapToLong(Long::longValue).sum();
        return ResumenSalidaResponse.builder().total(total).porEstado(porEstado).build();
    }

    /** HU06 — Resumen de salida por estado, filtrado por las áreas del R5 (dashboard). */
    @Override
    @Transactional(readOnly = true)
    public ResumenSalidaResponse miResumen() {
        List<Integer> areaIds = usuarioAutenticadoResolver.getAreaIds();
        if (areaIds.isEmpty()) {
            return ResumenSalidaResponse.builder().total(0).porEstado(Map.of()).build();
        }
        Map<String, Long> porEstado = salidaRepository.contarPorEstadoByAreaRemitenteIds(areaIds).stream()
                .collect(Collectors.toMap(r -> (String) r[0], r -> (Long) r[1]));
        long total = porEstado.values().stream().mapToLong(Long::longValue).sum();
        return ResumenSalidaResponse.builder().total(total).porEstado(porEstado).build();
    }

    /** HU10 — Asignación de mensajero interno (transición PENDIENTE → EN_RUTA). */
    @Override
    public EnvioRutaResponse asignarRuta(Long salidaId, AsignacionMensajeroRequest request) {
        CorrespondenciaSalida salida = cargarSalidaParaDespacho(salidaId);

        EnvioRuta envio = EnvioRuta.builder()
                .correspondenciaSalida(salida)
                .supervisorId(usuarioAutenticadoResolver.getId())
                .mensajeroNombre(request.getMensajeroNombre())
                .fechaAsignacion(LocalDateTime.now())
                .fechaEntregaProgramada(request.getFechaEntregaProgramada())
                .observaciones(request.getObservaciones())
                .build();
        envioRutaRepository.save(envio);

        salida.setEstado("EN_RUTA");
        salida.setViaDespacho("MENSAJERO_INTERNO");
        salidaRepository.save(salida);

        return EnvioRutaResponse.builder()
                .id(envio.getId())
                .correspondenciaSalidaId(salida.getId())
                .numeroControl(salida.getNumeroControl())
                .supervisorId(envio.getSupervisorId())
                .mensajeroNombre(envio.getMensajeroNombre())
                .fechaAsignacion(envio.getFechaAsignacion())
                .fechaEntregaProgramada(envio.getFechaEntregaProgramada())
                .observaciones(envio.getObservaciones())
                .build();
    }

    /** HU10 — Registro de guía de paquetería (transición PENDIENTE → EN_RUTA). */
    @Override
    public EnvioPaqueteriaResponse registrarPaqueteria(Long salidaId, RegistroPaqueteriaRequest request) {
        if (!VIAS_PAQUETERIA.contains(request.getVia())) {
            throw new BusinessException("La vía debe ser PAQUETERIA_PRIVADA o CORREOS_MEXICO.");
        }
        CorrespondenciaSalida salida = cargarSalidaParaDespacho(salidaId);

        EnvioPaqueteria envio = EnvioPaqueteria.builder()
                .correspondenciaSalida(salida)
                .empresa(request.getEmpresa())
                .numeroGuia(request.getNumeroGuia())
                .fechaEnvio(request.getFechaEnvio() != null ? request.getFechaEnvio() : LocalDateTime.now())
                .costo(request.getCosto())
                .build();
        envioPaqueteriaRepository.save(envio);

        salida.setEstado("EN_RUTA");
        salida.setViaDespacho(request.getVia());
        salidaRepository.save(salida);

        return EnvioPaqueteriaResponse.builder()
                .id(envio.getId())
                .correspondenciaSalidaId(salida.getId())
                .numeroControl(salida.getNumeroControl())
                .empresa(envio.getEmpresa())
                .numeroGuia(envio.getNumeroGuia())
                .fechaEnvio(envio.getFechaEnvio())
                .costo(envio.getCosto())
                .build();
    }

    /** Carga la salida y valida que esté pendiente de despacho (HU10). */
    private CorrespondenciaSalida cargarSalidaParaDespacho(Long salidaId) {
        CorrespondenciaSalida salida = salidaRepository.findById(salidaId)
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de salida", salidaId));
        if (!"PENDIENTE".equals(salida.getEstado())) {
            throw new BusinessException("La salida ya está en ruta o fue entregada; no se puede despachar de nuevo.");
        }
        return salida;
    }
}
