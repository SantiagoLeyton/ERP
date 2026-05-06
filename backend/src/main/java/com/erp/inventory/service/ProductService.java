package com.erp.inventory.service;

import com.erp.inventory.dto.ProductRequest;
import com.erp.inventory.dto.ProductResponse;
import com.erp.inventory.dto.UpdateStockRequest;
import com.erp.inventory.entity.Product;
import com.erp.inventory.repository.ProductRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product p = new Product();
        p.setNombre(request.getNombre().trim());
        p.setCategoria(request.getCategoria().trim());
        p.setStockActual(request.getStockActual());
        p.setStockMinimo(request.getStockMinimo());
        p.setPrecio(request.getPrecio());
        p.setFechaCreacion(Instant.now());
        return toResponse(productRepository.save(p));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> list() {
        return productRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getById(Long id) {
        return toResponse(findProduct(id));
    }

    @Transactional
    public ProductResponse updateStock(Long id, UpdateStockRequest request) {
        Product p = findProduct(id);
        p.setStockActual(request.getStockActual());
        return toResponse(productRepository.save(p));
    }

    @Transactional
    public void delete(Long id) {
        Product p = findProduct(id);
        productRepository.delete(p);
    }

    public Product findProduct(Long id) {
        return productRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }

    private ProductResponse toResponse(Product p) {
        ProductResponse r = new ProductResponse();
        r.setId(p.getId());
        r.setNombre(p.getNombre());
        r.setCategoria(p.getCategoria());
        r.setStockActual(p.getStockActual());
        r.setStockMinimo(p.getStockMinimo());
        r.setPrecio(p.getPrecio());
        r.setFechaCreacion(p.getFechaCreacion());
        return r;
    }
}
