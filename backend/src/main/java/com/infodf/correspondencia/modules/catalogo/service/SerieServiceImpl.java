package com.infodf.correspondencia.modules.catalogo.service;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;
import com.infodf.correspondencia.modules.catalogo.mapper.SerieMapper;
import com.infodf.correspondencia.modules.catalogo.model.Serie;
import com.infodf.correspondencia.modules.catalogo.repository.SerieRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SerieServiceImpl implements SerieService {

    private static final String CACHE = "catalogo_series";

    private final SerieRepository serieRepository;

    public SerieServiceImpl(SerieRepository serieRepository) {
        this.serieRepository = serieRepository;
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(CACHE)
    public List<SerieResponse> listar() {
        return serieRepository.findAll().stream()
                .map(SerieMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SerieResponse obtenerPorId(Long id) {
        return serieRepository.findById(id)
                .map(SerieMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Serie", id));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public SerieResponse crear(SerieRequest request) {
        return SerieMapper.toResponse(serieRepository.save(SerieMapper.toEntity(request)));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public SerieResponse actualizar(Long id, SerieRequest request) {
        Serie serie = serieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serie", id));
        serie.setCodigo(request.getCodigo());
        serie.setNombre(request.getNombre());
        return SerieMapper.toResponse(serieRepository.save(serie));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public void eliminar(Long id) {
        if (!serieRepository.existsById(id)) {
            throw new ResourceNotFoundException("Serie", id);
        }
        serieRepository.deleteById(id);
    }
}
