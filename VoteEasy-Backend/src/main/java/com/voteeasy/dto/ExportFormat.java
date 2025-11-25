package com.voteeasy.dto;

/**
 * Enum representing supported export formats.
 */
public enum ExportFormat {
    PDF("application/pdf", "pdf"),
    EXCEL("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx"),
    CSV("text/csv", "csv");
    
    private final String contentType;
    private final String fileExtension;
    
    ExportFormat(String contentType, String fileExtension) {
        this.contentType = contentType;
        this.fileExtension = fileExtension;
    }
    
    public String getContentType() {
        return contentType;
    }
    
    public String getFileExtension() {
        return fileExtension;
    }
}