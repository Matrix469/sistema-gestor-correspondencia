package com.infodf.correspondencia.modules.correspondencia.acuse.service;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.mapper.AcuseMapper;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;
import com.infodf.correspondencia.modules.correspondencia.acuse.repository.AcuseRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AcuseServiceImpl implements AcuseService {

    private final AcuseRepository acuseRepository;

    public AcuseServiceImpl(AcuseRepository acuseRepository) {
        this.acuseRepository = acuseRepository;
    }

    @Override
    public AcuseStatusResponse recibir(RecibirAcuseRequest request) {
        AcuseRecibo guardado = acuseRepository.save(AcuseMapper.toEntity(request));
        return AcuseMapper.toResponse(guardado);
    }

    @Override
    @Transactional(readOnly = true)
    public AcuseStatusResponse obtenerPorId(Long id) {
        return acuseRepository.findById(id)
                .map(AcuseMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Acuse", id));
    }
}
