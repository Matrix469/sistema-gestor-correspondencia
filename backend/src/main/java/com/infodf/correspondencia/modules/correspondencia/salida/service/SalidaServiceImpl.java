package com.infodf.correspondencia.modules.correspondencia.salida.service;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.AsignacionRutaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.mapper.SalidaMapper;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.modules.correspondencia.salida.model.Envio;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.EnvioRepository;
import com.infodf.correspondencia.modules.correspondencia.salida.repository.SalidaRepository;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SalidaServiceImpl implements SalidaService {

    private final SalidaRepository salidaRepository;
    private final EnvioRepository envioRepository;

    public SalidaServiceImpl(SalidaRepository salidaRepository, EnvioRepository envioRepository) {
        this.salidaRepository = salidaRepository;
        this.envioRepository = envioRepository;
    }

    @Override
    public RegistroSalidaResponse registrar(RegistroSalidaRequest request) {
        return SalidaMapper.toResponse(salidaRepository.save(SalidaMapper.toEntity(request)));
    }

    @Override
    @Transactional(readOnly = true)
    public RegistroSalidaResponse obtenerPorId(Long id) {
        return salidaRepository.findById(id)
                .map(SalidaMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Correspondencia de salida", id));
    }

    @Override
    public void asignarRuta(AsignacionRutaRequest request) {
        Envio envio = envioRepository.findById(request.getEnvioId())
                .orElseThrow(() -> new ResourceNotFoundException("Envio", request.getEnvioId()));
        envio.setTipoEnvio(request.getTipoEnvio());
        envio.setDireccionDestino(request.getDireccionDestino());
        envioRepository.save(envio);
    }
}
