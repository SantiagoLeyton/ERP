package com.erp.inventory.controller;

import com.erp.inventory.dto.PredictionRequest;
import com.erp.inventory.dto.PredictionResponse;
import com.erp.inventory.service.InventoryPredictionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    private final InventoryPredictionService predictionService;

    public PredictionController(InventoryPredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @PostMapping("/product/{productId}")
    @ResponseStatus(HttpStatus.CREATED)
    public PredictionResponse generate(
            @PathVariable Long productId, @Valid @RequestBody PredictionRequest request) {
        return predictionService.generateForProduct(productId, request);
    }

    @GetMapping
    public List<PredictionResponse> list() {
        return predictionService.listAll();
    }

    @GetMapping("/product/{productId}")
    public PredictionResponse getByProduct(@PathVariable Long productId) {
        return predictionService.getLatestForProduct(productId);
    }
}
