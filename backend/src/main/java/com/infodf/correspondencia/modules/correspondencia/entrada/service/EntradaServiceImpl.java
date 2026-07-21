package com.infodf.correspondencia.modules.correspondencia.entrada.service;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.mapper.EntradaMapper;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
import com.infodf.correspondencia.modules.correspondencia.entrada.repository.EntradaRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class EntradaServiceImpl implements EntradaService {

    private final EntradaRepository entradaRepository;

    public EntradaServiceImpl(EntradaRepository entradaRepository) {
        this.entradaRepository = entradaRepository;
    }

    @Override
    public RegistroEntradaResponse registrar(RegistroEntradaRequest request) {
        CorrespondenciaEntrada guardada = entradaRepository.save(EntradaMapper.toEntity(request));
        // El folio lo asigna el trigger PostgreSQL BEFORE INSERT.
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
