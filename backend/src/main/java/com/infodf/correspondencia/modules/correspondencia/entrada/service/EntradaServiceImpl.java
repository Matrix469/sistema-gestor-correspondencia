package com.infodf.correspondencia.modules.correspondencia.entrada.service;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.catalogo.repository.AreaRepository;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.mapper.EntradaMapper;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
import com.infodf.correspondencia.modules.correspondencia.entrada.repository.EntradaRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class EntradaServiceImpl implements EntradaService {

    private final EntradaRepository entradaRepository;
    private final AreaRepository areaRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public EntradaServiceImpl(EntradaRepository entradaRepository, AreaRepository areaRepository) {
        this.entradaRepository = entradaRepository;
        this.areaRepository = areaRepository;
    }

    @Override
    public RegistroEntradaResponse registrar(RegistroEntradaRequest request) {
        Area area = areaRepository.findById(request.getAreaDestinatariaId())
                .orElseThrow(() -> new ResourceNotFoundException("Area", request.getAreaDestinatariaId()));

        CorrespondenciaEntrada entrada = EntradaMapper.toEntity(request);
        entrada.setArea(area);

        CorrespondenciaEntrada guardada = entradaRepository.save(entrada);
        entradaRepository.flush(); // fuerza el INSERT → el trigger trg_folio_entrada setea el folio
        // refresh(): ignora la caché L1 de Hibernate y recarga la entidad desde la BD,
        // trayendo el folio que el trigger escribió del lado del servidor.
        // (findById no sirve aquí porque devolvería la entidad cacheada sin el folio.)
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

    @Override
    @Transactional(readOnly = true)
    public List<BandejaItemResponse> bandeja() {
        return entradaRepository.findAll().stream()
                .map(EntradaMapper::toBandejaItem)
                .toList();
    }
}
