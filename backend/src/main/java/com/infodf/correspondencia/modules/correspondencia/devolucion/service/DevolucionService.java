package com.infodf.correspondencia.modules.correspondencia.devolucion.service;

import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request.DevolucionRequest;
import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response.DevolucionResponse;
import com.infodf.correspondencia.modules.correspondencia.devolucion.mapper.DevolucionMapper;
import com.infodf.correspondencia.modules.correspondencia.devolucion.repository.DevolucionRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class DevolucionService {

    private final DevolucionRepository devolucionRepository;

    public DevolucionService(DevolucionRepository devolucionRepository) {
        this.devolucionRepository = devolucionRepository;
    }

    public DevolucionResponse registrar(DevolucionRequest request) {
        return DevolucionMapper.toResponse(devolucionRepository.save(DevolucionMapper.toEntity(request)));
    }

    @Transactional(readOnly = true)
    public DevolucionResponse obtenerPorId(Long id) {
        return devolucionRepository.findById(id)
                .map(DevolucionMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Devolucion", id));
    }
}
