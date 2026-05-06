package com.erp.inventory.repository;

import com.erp.inventory.entity.PrediccionInventario;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PrediccionInventarioRepository extends JpaRepository<PrediccionInventario, Long> {

    @EntityGraph(attributePaths = "producto")
    List<PrediccionInventario> findAllByOrderByFechaPrediccionDesc();

    @EntityGraph(attributePaths = "producto")
    Optional<PrediccionInventario> findFirstByProductoIdOrderByFechaPrediccionDesc(Long productId);
}
