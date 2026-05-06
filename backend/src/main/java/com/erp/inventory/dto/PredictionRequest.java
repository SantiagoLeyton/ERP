package com.erp.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class PredictionRequest {

    @NotNull
    @DecimalMin(value = "0.0001")
    private BigDecimal demandaPromedioMensual;

    public BigDecimal getDemandaPromedioMensual() {
        return demandaPromedioMensual;
    }

    public void setDemandaPromedioMensual(BigDecimal demandaPromedioMensual) {
        this.demandaPromedioMensual = demandaPromedioMensual;
    }
}
