package com.infodf.correspondencia.modules.correspondencia.salida.service;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.catalogo.repository.AreaRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.mapper.SalidaMapper;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.SalidaRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SalidaServiceImpl implements SalidaService {

    private final SalidaRepository salidaRepository;
    private final AreaRepository areaRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public SalidaServiceImpl(SalidaRepository salidaRepository, AreaRepository areaRepository) {
        this.salidaRepository = salidaRepository;
        this.areaRepository = areaRepository;
    }

    @Override
    public RegistroSalidaResponse registrar(RegistroSalidaRequest request) {
        Area area = areaRepository.findById(request.getAreaRemitenteId())
                .orElseThrow(() -> new ResourceNotFoundException("Area", request.getAreaRemitenteId()));

        CorrespondenciaSalida salida = SalidaMapper.toEntity(request);
        salida.setAreaRemitente(area);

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
}
