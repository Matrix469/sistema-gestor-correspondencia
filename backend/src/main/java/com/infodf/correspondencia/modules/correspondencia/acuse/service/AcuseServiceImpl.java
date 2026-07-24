package com.infodf.correspondencia.modules.correspondencia.acuse.service;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.mapper.AcuseMapper;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;
import com.infodf.correspondencia.modules.correspondencia.acuse.repository.AcuseRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.SalidaRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AcuseServiceImpl implements AcuseService {

    private final AcuseRepository acuseRepository;
    private final SalidaRepository salidaRepository;

    public AcuseServiceImpl(AcuseRepository acuseRepository, SalidaRepository salidaRepository) {
        this.acuseRepository = acuseRepository;
        this.salidaRepository = salidaRepository;
    }

    @Override
    public AcuseStatusResponse recibir(RecibirAcuseRequest request) {
        CorrespondenciaSalida salida = salidaRepository.findById(request.getCorrespondenciaSalidaId())
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de salida",
                        request.getCorrespondenciaSalidaId()));

        AcuseRecibo acuse = AcuseMapper.toEntity(request);
        acuse.setCorrespondenciaSalida(salida);
        // La transición de estado (salida → ACUSE_RECIBIDO) y validaciones se incorporan en la Fase 3 (HU12).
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
