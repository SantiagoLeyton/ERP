package com.erp.inventory.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class PredictionResponse {

    private Long id;
    private Long productoId;
    private String productoNombre;
    private BigDecimal demandaPromedioMensual;
    private Integer stockActual;
    private Integer stockMinimo;
    private BigDecimal mesesEstimados;
    private String recomendacion;
    private Instant fechaPrediccion;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProductoId() {
        return productoId;
    }

    public void setProductoId(Long productoId) {
        this.productoId = productoId;
    }

    public String getProductoNombre() {
        return productoNombre;
    }

    public void setProductoNombre(String productoNombre) {
        this.productoNombre = productoNombre;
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
