package com.infodf.correspondencia.modules.catalogo.service;

import com.infodf.correspondencia.modules.catalogo.dto.request.AreaRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.AreaResponse;
import com.infodf.correspondencia.modules.catalogo.mapper.AreaMapper;
import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.catalogo.repository.AreaRepository;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AreaServiceImpl implements AreaService {

    private static final String CACHE = "catalogo_areas";

    private final AreaRepository areaRepository;

    public AreaServiceImpl(AreaRepository areaRepository) {
        this.areaRepository = areaRepository;
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(CACHE)
    public List<AreaResponse> listar() {
        return areaRepository.findAll().stream()
                .map(AreaMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AreaResponse obtenerPorId(Integer id) {
        return AreaMapper.toResponse(findArea(id));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public AreaResponse crear(AreaRequest request) {
        if (areaRepository.existsByCodigo(request.getCodigo())) {
            throw new BusinessException("Ya existe un área con la clave " + request.getCodigo());
        }
        Area area = AreaMapper.toEntity(request);
        area.setAreaPadre(resolveParent(request.getParentAreaId()));
        return AreaMapper.toResponse(areaRepository.save(area));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public AreaResponse actualizar(Integer id, AreaRequest request) {
        Area area = findArea(id);
        if (areaRepository.existsByCodigoAndIdNot(request.getCodigo(), id)) {
            throw new BusinessException("Ya existe un área con la clave " + request.getCodigo());
        }
        area.setCodigo(request.getCodigo());
        area.setNombre(request.getNombre());
        area.setAreaPadre(resolveParent(request.getParentAreaId()));
        return AreaMapper.toResponse(areaRepository.save(area));
    }

    @Override
    @CacheEvict(value = CACHE, allEntries = true)
    public void eliminar(Integer id) {
        Area area = findArea(id);
        area.setActiva(false);
        areaRepository.save(area);
    }

    private Area findArea(Integer id) {
        return areaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Area", id));
    }

    private Area resolveParent(Integer parentAreaId) {
        if (parentAreaId == null) {
            return null;
        }
        return areaRepository.findById(parentAreaId)
                .orElseThrow(() -> new ResourceNotFoundException("Area", parentAreaId));
    }
}
