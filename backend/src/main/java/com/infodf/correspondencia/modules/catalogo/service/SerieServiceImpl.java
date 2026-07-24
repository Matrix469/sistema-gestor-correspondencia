package com.infodf.correspondencia.modules.catalogo.service;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.request.SubserieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.ResumenCatalogoResponse;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;
import com.infodf.correspondencia.modules.catalogo.dto.response.SubserieResponse;
import com.infodf.correspondencia.modules.catalogo.mapper.SerieMapper;
import com.infodf.correspondencia.modules.catalogo.mapper.SubserieMapper;
import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.catalogo.model.Serie;
import com.infodf.correspondencia.modules.catalogo.model.Subserie;
import com.infodf.correspondencia.modules.catalogo.repository.AreaRepository;
import com.infodf.correspondencia.modules.catalogo.repository.SerieRepository;
import com.infodf.correspondencia.modules.catalogo.repository.SubserieRepository;
import com.infodf.correspondencia.shared.exception.BusinessException;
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
    private final AreaRepository areaRepository;
    private final SubserieRepository subserieRepository;

    public SerieServiceImpl(SerieRepository serieRepository,
                            AreaRepository areaRepository,
                            SubserieRepository subserieRepository) {
        this.serieRepository = serieRepository;
        this.areaRepository = areaRepository;
        this.subserieRepository = subserieRepository;
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(CACHE)
    public List<SerieResponse> listar() {
        return serieRepository.findAllWithArea().stream()
                .map(SerieMapper::toResponseLite)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SerieResponse obtenerPorId(Integer id) {
        return SerieMapper.toResponse(findSerie(id));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public SerieResponse crear(SerieRequest request) {
        if (serieRepository.existsByCodigo(request.getCodigo())) {
            throw new BusinessException("Ya existe una serie con el código " + request.getCodigo());
        }
        Serie serie = SerieMapper.toEntity(request);
        serie.setArea(resolveArea(request.getAreaId()));
        return SerieMapper.toResponseLite(serieRepository.save(serie));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public SerieResponse actualizar(Integer id, SerieRequest request) {
        Serie serie = findSerie(id);
        if (serieRepository.existsByCodigoAndIdNot(request.getCodigo(), id)) {
            throw new BusinessException("Ya existe una serie con el código " + request.getCodigo());
        }
        serie.setCodigo(request.getCodigo());
        serie.setNombre(request.getNombre());
        serie.setDescripcion(request.getDescripcion());
        serie.setArea(resolveArea(request.getAreaId()));
        return SerieMapper.toResponseLite(serieRepository.save(serie));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public void eliminar(Integer id) {
        Serie serie = findSerie(id);
        // TODO (HU08+): impedir desactivar si la serie tiene documentos asociados.
        serie.setActiva(false);
        serieRepository.save(serie);
    }

    // --- Subseries ---

    @Override
    @Transactional(readOnly = true)
    public List<SubserieResponse> listarSubseries(Integer serieId) {
        findSerie(serieId);
        return subserieRepository.findBySerieIdAndActivaTrue(serieId).stream()
                .map(SubserieMapper::toResponse)
                .toList();
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public SubserieResponse crearSubserie(Integer serieId, SubserieRequest request) {
        Serie serie = findSerie(serieId);
        if (subserieRepository.existsByCodigo(request.getCodigo())) {
            throw new BusinessException("Ya existe una subserie con el código " + request.getCodigo());
        }
        Subserie subserie = SubserieMapper.toEntity(request);
        subserie.setSerie(serie);
        return SubserieMapper.toResponse(subserieRepository.save(subserie));
    }

    @Override
    @Transactional(readOnly = true)
    public ResumenCatalogoResponse resumen() {
        return ResumenCatalogoResponse.builder()
                .seriesTotal(serieRepository.count())
                .seriesActivas(serieRepository.countByActivaTrue())
                .subseriesTotal(subserieRepository.count())
                .subseriesActivas(subserieRepository.countByActivaTrue())
                .areasTotal(areaRepository.count())
                .build();
    }

    private Serie findSerie(Integer id) {
        return serieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serie", id));
    }

    private Area resolveArea(Integer areaId) {
        if (areaId == null) {
            return null;
        }
        return areaRepository.findById(areaId)
                .orElseThrow(() -> new ResourceNotFoundException("Area", areaId));
    }
}
