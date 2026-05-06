package com.erp.inventory.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "inventory_predictions")
public class PrediccionInventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product producto;

    @Column(nullable = false, precision = 14, scale = 4)
    private BigDecimal demandaPromedioMensual;

    @Column(nullable = false)
    private Integer stockActual;

    @Column(nullable = false)
    private Integer stockMinimo;

    @Column(precision = 14, scale = 4)
    private BigDecimal mesesEstimados;

    @Column(nullable = false, length = 200)
    private String recomendacion;

    @Column(nullable = false)
    private Instant fechaPrediccion;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Product getProducto() {
        return producto;
    }

    public void setProducto(Product producto) {
        this.producto = producto;
    }

    public BigDecimal getDemandaPromedioMensual() {
        return demandaPromedioMensual;
    }

    public void setDemandaPromedioMensual(BigDecimal demandaPromedioMensual) {
        this.demandaPromedioMensual = demandaPromedioMensual;
    }

    public Integer getStockActual() {
        return stockActual;
    }

    public void setStockActual(Integer stockActual) {
        this.stockActual = stockActual;
    }

    public Integer getStockMinimo() {
        return stockMinimo;
    }

    public void setStockMinimo(Integer stockMinimo) {
        this.stockMinimo = stockMinimo;
    }

    public BigDecimal getMesesEstimados() {
        return mesesEstimados;
    }

    public void setMesesEstimados(BigDecimal mesesEstimados) {
        this.mesesEstimados = mesesEstimados;
    }

    public String getRecomendacion() {
        return recomendacion;
    }

    public void setRecomendacion(String recomendacion) {
        this.recomendacion = recomendacion;
    }

    public Instant getFechaPrediccion() {
        return fechaPrediccion;
    }

    public void setFechaPrediccion(Instant fechaPrediccion) {
        this.fechaPrediccion = fechaPrediccion;
    }
}
