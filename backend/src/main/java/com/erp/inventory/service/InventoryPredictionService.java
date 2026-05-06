package com.erp.inventory.service;

import com.erp.inventory.dto.PredictionRequest;
import com.erp.inventory.dto.PredictionResponse;
import com.erp.inventory.entity.PrediccionInventario;
import com.erp.inventory.entity.Product;
import com.erp.inventory.repository.PrediccionInventarioRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InventoryPredictionService {

    private static final String URGENT = "Reabastecer urgentemente";
    private static final String BUY_MONTH = "Comprar inventario este mes";
    private static final String STABLE = "Inventario estable, revisar pronto";
    private static final String SUFFICIENT = "Inventario suficiente";

    private final ProductService productService;
    private final PrediccionInventarioRepository prediccionRepository;

    public InventoryPredictionService(
            ProductService productService, PrediccionInventarioRepository prediccionRepository) {
        this.productService = productService;
        this.prediccionRepository = prediccionRepository;
    }

    @Transactional
    public PredictionResponse generateForProduct(Long productId, PredictionRequest request) {
        Product product = productService.findProduct(productId);
        int stockActual = product.getStockActual();
        int stockMinimo = product.getStockMinimo();
        BigDecimal demanda = request.getDemandaPromedioMensual();

        BigDecimal mesesEstimados =
                demanda.compareTo(BigDecimal.ZERO) == 0
                        ? null
                        : BigDecimal.valueOf(stockActual)
                                .divide(demanda, 4, RoundingMode.HALF_UP);

        String recomendacion = resolveRecommendation(stockActual, stockMinimo, demanda, mesesEstimados);

        PrediccionInventario row = new PrediccionInventario();
        row.setProducto(product);
        row.setDemandaPromedioMensual(demanda);
        row.setStockActual(stockActual);
        row.setStockMinimo(stockMinimo);
        row.setMesesEstimados(mesesEstimados);
        row.setRecomendacion(recomendacion);
        row.setFechaPrediccion(Instant.now());

        PrediccionInventario saved = prediccionRepository.save(row);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PredictionResponse> listAll() {
        return prediccionRepository.findAllByOrderByFechaPrediccionDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PredictionResponse getLatestForProduct(Long productId) {
        productService.findProduct(productId);
        PrediccionInventario row = prediccionRepository
                .findFirstByProductoIdOrderByFechaPrediccionDesc(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "No hay predicciones para este producto"));
        return toResponse(row);
    }

    private String resolveRecommendation(
            int stockActual, int stockMinimo, BigDecimal demanda, BigDecimal mesesEstimados) {
        if (stockActual <= stockMinimo) {
            return URGENT;
        }
        if (mesesEstimados == null) {
            return URGENT;
        }
        BigDecimal ratio = mesesEstimados;
        if (ratio.compareTo(BigDecimal.ONE) < 0) {
            return BUY_MONTH;
        }
        if (ratio.compareTo(BigDecimal.ONE) >= 0 && ratio.compareTo(new BigDecimal("3")) <= 0) {
            return STABLE;
        }
        return SUFFICIENT;
    }

    private PredictionResponse toResponse(PrediccionInventario p) {
        PredictionResponse r = new PredictionResponse();
        r.setId(p.getId());
        r.setProductoId(p.getProducto().getId());
        r.setProductoNombre(p.getProducto().getNombre());
        r.setDemandaPromedioMensual(p.getDemandaPromedioMensual());
        r.setStockActual(p.getStockActual());
        r.setStockMinimo(p.getStockMinimo());
        r.setMesesEstimados(p.getMesesEstimados());
        r.setRecomendacion(p.getRecomendacion());
        r.setFechaPrediccion(p.getFechaPrediccion());
        return r;
    }
}
