package com.infodf.correspondencia.modules.correspondencia.acuse.service;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.mapper.AcuseMapper;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;
import com.infodf.correspondencia.modules.correspondencia.acuse.repository.AcuseRepository;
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
public class AcuseServiceImpl implements AcuseService {

    private static final Set<String> ESTADOS_DESPACHADA = Set.of("EN_RUTA", "ENTREGADO");

    private final AcuseRepository acuseRepository;
    private final SalidaRepository salidaRepository;
    private final UsuarioAutenticadoResolver usuarioAutenticadoResolver;

    public AcuseServiceImpl(AcuseRepository acuseRepository, SalidaRepository salidaRepository,
                            UsuarioAutenticadoResolver usuarioAutenticadoResolver) {
        this.acuseRepository = acuseRepository;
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

    @Override
    @Transactional(readOnly = true)
    public AcuseStatusResponse obtenerPorId(Long id) {
        return acuseRepository.findById(id)
                .map(AcuseMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Acuse", id));
    }
}
