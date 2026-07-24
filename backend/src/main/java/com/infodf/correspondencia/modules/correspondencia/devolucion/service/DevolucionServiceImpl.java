package com.infodf.correspondencia.modules.correspondencia.devolucion.service;

import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request.DevolucionRequest;
import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response.DevolucionResponse;
import com.infodf.correspondencia.modules.correspondencia.devolucion.mapper.DevolucionMapper;
import com.infodf.correspondencia.modules.correspondencia.devolucion.model.Devolucion;
import com.infodf.correspondencia.modules.correspondencia.devolucion.repository.DevolucionRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.SalidaRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class DevolucionServiceImpl implements DevolucionService {

    private final DevolucionRepository devolucionRepository;
    private final SalidaRepository salidaRepository;

    public DevolucionServiceImpl(DevolucionRepository devolucionRepository, SalidaRepository salidaRepository) {
        this.devolucionRepository = devolucionRepository;
        this.salidaRepository = salidaRepository;
    }

    @Override
    public DevolucionResponse registrar(DevolucionRequest request) {
        CorrespondenciaSalida salida = salidaRepository.findById(request.getCorrespondenciaSalidaId())
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de salida",
                        request.getCorrespondenciaSalidaId()));

        Devolucion devolucion = DevolucionMapper.toEntity(request);
        devolucion.setCorrespondenciaSalida(salida);
        // La validación del motivo (CHECK) y la transición (salida → NO_ENTREGADO) se incorporan en la Fase 4 (HU13).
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
