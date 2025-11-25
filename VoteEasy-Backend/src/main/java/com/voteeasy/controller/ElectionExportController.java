package com.voteeasy.controller;

import com.voteeasy.dto.ExportFormat;
import com.voteeasy.service.ElectionExportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/elections")
@RequiredArgsConstructor
@Slf4j
public class ElectionExportController {

    private final ElectionExportService electionExportService;

    @GetMapping("/{electionId}/export")
    public ResponseEntity<Resource> exportElectionResults(
            @PathVariable Long electionId,
            @RequestParam(defaultValue = "PDF") ExportFormat format) {
        
        log.info("Export request for election {} in {} format", electionId, format);
        
        try {
            Resource resource = electionExportService.exportElectionResults(electionId, format);
            
            String filename = String.format("election-%d-results.%s", electionId, format.getFileExtension());
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(format.getContentType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                    .body(resource);
                    
        } catch (Exception e) {
            log.error("Export failed for election {}: {}", electionId, e.getMessage());
            throw e;
        }
    }

    @GetMapping("/{electionId}/export/formats")
    public ResponseEntity<?> getAvailableExportFormats(@PathVariable Long electionId) {
        return ResponseEntity.ok(ExportFormat.values());
    }
}