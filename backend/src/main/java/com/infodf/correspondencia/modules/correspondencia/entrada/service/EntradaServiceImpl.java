package com.infodf.correspondencia.modules.correspondencia.entrada.service;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.catalogo.repository.AreaRepository;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.NotificarRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RecepcionRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.ConsultaPublicaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.NotificacionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RecepcionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.ResumenEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.mapper.EntradaMapper;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.NotificacionEntrada;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.RecepcionEntrada;
import com.infodf.correspondencia.modules.correspondencia.entrada.repository.EntradaRepository;
import com.infodf.correspondencia.modules.correspondencia.entrada.repository.NotificacionEntradaRepository;
import com.infodf.correspondencia.modules.correspondencia.entrada.repository.RecepcionEntradaRepository;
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
public class EntradaServiceImpl implements EntradaService {

    private static final List<String> ESTADOS_BANDEJA_R5 = List.of("NOTIFICADA", "RECOGIDA");

    private final EntradaRepository entradaRepository;
    private final AreaRepository areaRepository;
    private final NotificacionEntradaRepository notificacionRepository;
    private final RecepcionEntradaRepository recepcionRepository;
    private final UsuarioAutenticadoResolver usuarioAutenticadoResolver;

    @PersistenceContext
    private EntityManager entityManager;

    public EntradaServiceImpl(EntradaRepository entradaRepository, AreaRepository areaRepository,
                              NotificacionEntradaRepository notificacionRepository,
                              RecepcionEntradaRepository recepcionRepository,
                              UsuarioAutenticadoResolver usuarioAutenticadoResolver) {
        this.entradaRepository = entradaRepository;
        this.areaRepository = areaRepository;
        this.notificacionRepository = notificacionRepository;
        this.recepcionRepository = recepcionRepository;
        this.usuarioAutenticadoResolver = usuarioAutenticadoResolver;
    }

    @Override
    public RegistroEntradaResponse registrar(RegistroEntradaRequest request) {
        Area area = areaRepository.findById(request.getAreaDestinatariaId())
                .orElseThrow(() -> new ResourceNotFoundException("Area", request.getAreaDestinatariaId()));

        CorrespondenciaEntrada entrada = EntradaMapper.toEntity(request);
        entrada.setArea(area);

        CorrespondenciaEntrada guardada = entradaRepository.save(entrada);
        entradaRepository.flush(); // fuerza el INSERT → el trigger trg_folio_entrada setea el folio
        // refresh(): ignora la caché L1 de Hibernate y recarga desde la BD, trayendo el folio
        // que el trigger escribió del lado del servidor. (findById devolvería la entidad cacheada sin folio.)
        entityManager.refresh(guardada);
        return EntradaMapper.toResponse(guardada);
    }

    @Override
    @Transactional(readOnly = true)
    public RegistroEntradaResponse obtenerPorId(Long id) {
        return entradaRepository.findById(id)
                .map(EntradaMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de entrada", id));
    }

    /** HU08 — Consulta pública por folio (acceso ciudadano vía QR). */
    @Override
    @Transactional(readOnly = true)
    public ConsultaPublicaResponse consultarPorFolio(String folio) {
        CorrespondenciaEntrada e = entradaRepository.findByFolio(folio)
                .orElseThrow(() -> new ResourceNotFoundException("Folio", folio));
        return ConsultaPublicaResponse.builder()
                .folio(e.getFolio())
                .tipoDocumento(e.getTipoDocumento())
                .estado(e.getEstado())
                .areaDestinatariaNombre(e.getArea() != null ? e.getArea().getNombre() : null)
                .fechaRecepcion(e.getFechaRecepcion())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BandejaItemResponse> bandeja() {
        return entradaRepository.findAll().stream()
                .map(EntradaMapper::toBandejaItem)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BandejaItemResponse> miBandeja() {
        List<Integer> areaIds = usuarioAutenticadoResolver.getAreaIds();
        if (areaIds.isEmpty()) {
            return List.of();
        }
        List<CorrespondenciaEntrada> entradas =
                entradaRepository.findByAreaDestinatariaIdInAndEstadoIn(areaIds, ESTADOS_BANDEJA_R5);

        // HU11 (SLA): fecha de notificación por correspondencia en un solo query (evita N+1).
        Set<Long> entradaIds = entradas.stream().map(CorrespondenciaEntrada::getId).collect(Collectors.toSet());
        Map<Long, LocalDateTime> notificadaPorEntrada = entradaIds.isEmpty()
                ? Map.of()
                : notificacionRepository.findByCorrespondenciaIdIn(entradaIds).stream()
                .collect(Collectors.toMap(
                        n -> n.getCorrespondencia().getId(),
                        NotificacionEntrada::getEnviadoAt,
                        (a, b) -> a.isAfter(b) ? a : b));

        return entradas.stream()
                .map(e -> EntradaMapper.toBandejaItem(e, notificadaPorEntrada.get(e.getId())))
                .toList();
    }

    /** HU06 — Resumen global de entrada por estado (dashboard). */
    @Override
    @Transactional(readOnly = true)
    public ResumenEntradaResponse resumen() {
        Map<String, Long> porEstado = entradaRepository.contarPorEstado().stream()
                .collect(Collectors.toMap(r -> (String) r[0], r -> (Long) r[1]));
        long total = porEstado.values().stream().mapToLong(Long::longValue).sum();
        return ResumenEntradaResponse.builder().total(total).porEstado(porEstado).build();
    }

    /** HU06 — Resumen de entrada por estado, filtrado por las áreas del R5 (dashboard). */
    @Override
    @Transactional(readOnly = true)
    public ResumenEntradaResponse miResumen() {
        List<Integer> areaIds = usuarioAutenticadoResolver.getAreaIds();
        if (areaIds.isEmpty()) {
            return ResumenEntradaResponse.builder().total(0).porEstado(Map.of()).build();
        }
        Map<String, Long> porEstado = entradaRepository.contarPorEstadoByAreaIds(areaIds).stream()
                .collect(Collectors.toMap(r -> (String) r[0], r -> (Long) r[1]));
        long total = porEstado.values().stream().mapToLong(Long::longValue).sum();
        return ResumenEntradaResponse.builder().total(total).porEstado(porEstado).build();
    }

    /** HU11 — Notificar al área destinataria (R3/R4): REGISTRADA → NOTIFICADA. */
    @Override
    public NotificacionResponse notificar(Long id, NotificarRequest request) {
        CorrespondenciaEntrada entrada = entradaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de entrada", id));

        if ("NOTIFICADA".equals(entrada.getEstado())) {
            throw new BusinessException("Esta correspondencia ya fue notificada al área.");
        }
        if (!"REGISTRADA".equals(entrada.getEstado())) {
            throw new BusinessException("Solo se puede notificar correspondencia en estado REGISTRADA.");
        }

        entrada.setEstado("NOTIFICADA");
        entradaRepository.save(entrada);

        String tipo = (request != null && request.getTipo() != null) ? request.getTipo() : "EMAIL";
        NotificacionEntrada notificacion = NotificacionEntrada.builder()
                .correspondencia(entrada)
                .area(entrada.getArea())
                .tipo(tipo)
                .enviadoAt(LocalDateTime.now())
                .leido(false)
                .build();
        return EntradaMapper.toNotificacionResponse(notificacionRepository.save(notificacion));
    }

    /** HU11 — Recepción / recogida por el área (R5): NOTIFICADA → RECOGIDA. */
    @Override
    public RecepcionResponse recibir(Long id, RecepcionRequest request) {
        CorrespondenciaEntrada entrada = entradaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de entrada", id));

        List<Integer> areaIds = usuarioAutenticadoResolver.getAreaIds();
        Area areaDest = entrada.getArea();
        if (areaDest == null || !areaIds.contains(areaDest.getId())) {
            throw new BusinessException("El área destinataria de esta correspondencia no está asignada a su usuario.");
        }
        if (recepcionRepository.existsByCorrespondenciaId(id)) {
            throw new BusinessException("Esta correspondencia ya fue recogida por el área.");
        }
        if (!"NOTIFICADA".equals(entrada.getEstado())) {
            throw new BusinessException("La correspondencia debe estar notificada para poder recibirla.");
        }

        entrada.setEstado("RECOGIDA");
        entradaRepository.save(entrada);

        RecepcionEntrada recepcion = RecepcionEntrada.builder()
                .correspondencia(entrada)
                .areaUsuarioId(usuarioAutenticadoResolver.getId())
                .fechaRecepcionFisica(LocalDateTime.now())
                .firmaDigital(request != null ? request.getFirmaDigital() : null)
                .observaciones(request != null ? request.getObservaciones() : null)
                .build();
        return EntradaMapper.toRecepcionResponse(recepcionRepository.save(recepcion));
    }
}
