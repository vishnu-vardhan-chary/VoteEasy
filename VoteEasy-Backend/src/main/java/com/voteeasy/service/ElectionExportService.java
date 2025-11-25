package com.voteeasy.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.voteeasy.dto.ElectionResultsDto;
import com.voteeasy.dto.ExportFormat;
import com.voteeasy.entity.Election;
import com.voteeasy.exceptions.ResourceNotFoundException;
import com.voteeasy.exceptions.ValidationException;
import com.voteeasy.repository.ElectionRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Complete service for exporting election results with real Excel support.
 * 
 * @author VoteEasy Team
 * @version 1.0
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ElectionExportService {

    private final ElectionRepository electionRepository;
    
    private static final DateTimeFormatter DATE_FORMATTER = 
        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * Export election results in the specified format.
     */
    @Transactional
    public Resource exportElectionResults(Long electionId, ExportFormat format) {
        log.info("Exporting election {} results in {} format", electionId, format);
        
        // Get election with all required data
        Election election = getElectionWithAllData(electionId);
        
        // Validate election can be exported
        validateElectionForExport(election);
        
        // Convert to DTO
        ElectionResultsDto results = ElectionResultsDto.fromElection(election);
        
        // Generate export based on format
        return switch (format) {
            case PDF -> generatePdfReport(results);
            case EXCEL -> generateExcelReport(results);
            case CSV -> generateCsvReport(results);
        };
    }

    /**
     * Get election data using separate queries to avoid multiple bag fetch.
     */
    private Election getElectionWithAllData(Long electionId) {
        // Get election with candidates
        Election election = electionRepository.findByIdWithCandidates(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election", "id", electionId));
        
        // Get total votes for the election
        Long totalVotes = electionRepository.countVotesByElectionId(electionId);
        
        // Update each candidate with their vote count
        if (election.getCandidates() != null) {
            election.getCandidates().forEach(candidate -> {
                Long candidateVoteCount = electionRepository.countVotesByCandidateId(candidate.getId());
                candidate.setVoteCount(candidateVoteCount != null ? candidateVoteCount.intValue() : 0);
            });
        }
        
        return election;
    }

    /**
     * Validate if election can be exported.
     */
    private void validateElectionForExport(Election election) {
        if (!election.hasEnded()) {
            throw new ValidationException(
                "Election results can only be exported for completed elections. " +
                "Current status: " + election.getStatus() +
                ". Election ends at: " + election.getEndTime()
            );
        }
        
        if (election.getCandidates() == null || election.getCandidates().isEmpty()) {
            throw new ValidationException("Election has no candidates to export");
        }
        
        // Check if there are any votes
        Long voteCount = electionRepository.countVotesByElectionId(election.getId());
        if (voteCount == null || voteCount == 0) {
            throw new ValidationException("No votes have been cast in this election");
        }
    }

 // ============ ENHANCED PDF GENERATION ============

    /**
     * Generate professional PDF report with better formatting.
     */
    private Resource generatePdfReport(ElectionResultsDto results) {
        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            
            // Don't use try-with-resources here since we might need multiple pages
            PDPageContentStream contentStream = new PDPageContentStream(document, page);
            
            try {
                // Font setup
                PDFont titleFont = PDType1Font.HELVETICA_BOLD;
                PDFont headerFont = PDType1Font.HELVETICA_BOLD;
                PDFont regularFont = PDType1Font.HELVETICA;
                
                float pageWidth = PDRectangle.A4.getWidth();
                float margin = 40;
                float yPosition = 750;
                float lineHeight = 14;
                float sectionSpacing = 20;
                
                // ===== HEADER SECTION =====
                // Title with proper centering
                addCenteredText(contentStream, titleFont, 18, pageWidth, yPosition, "ELECTION RESULTS REPORT");
                yPosition -= lineHeight * 2;
                
                // Draw a line under title
                contentStream.setLineWidth(1f);
                contentStream.moveTo(margin, yPosition);
                contentStream.lineTo(pageWidth - margin, yPosition);
                contentStream.stroke();
                yPosition -= sectionSpacing;
                
                // ===== ELECTION INFORMATION SECTION =====
                addLeftAlignedText(contentStream, headerFont, 14, margin, yPosition, "ELECTION INFORMATION");
                yPosition -= lineHeight * 1.5f;
                
                // Election details in a more structured format
                String[][] electionInfo = {
                    {"Title:", results.getElectionTitle()},
                    {"Description:", results.getElectionDescription()},
                    {"Start Time:", results.getStartTime().format(DATE_FORMATTER)},
                    {"End Time:", results.getEndTime().format(DATE_FORMATTER)},
                    {"Total Votes:", String.valueOf(results.getTotalVotes())},
                    {"Report Generated:", results.getGeneratedAt().format(DATE_FORMATTER)}
                };
                
                for (String[] info : electionInfo) {
                    // Label in bold
                    addLeftAlignedText(contentStream, headerFont, 10, margin, yPosition, info[0]);
                    // Value in regular font
                    addLeftAlignedText(contentStream, regularFont, 10, margin + 80, yPosition, info[1]);
                    yPosition -= lineHeight;
                }
                
                yPosition -= sectionSpacing;
                
                // ===== CANDIDATE RESULTS SECTION =====
                addLeftAlignedText(contentStream, headerFont, 14, margin, yPosition, "CANDIDATE RESULTS");
                yPosition -= lineHeight * 1.5f;
                
                // Table headers
                addLeftAlignedText(contentStream, headerFont, 10, margin, yPosition, "Rank");
                addLeftAlignedText(contentStream, headerFont, 10, margin + 40, yPosition, "Candidate");
                addLeftAlignedText(contentStream, headerFont, 10, margin + 200, yPosition, "Votes");
                addLeftAlignedText(contentStream, headerFont, 10, margin + 260, yPosition, "Percentage");
                
                // Draw header underline
                yPosition -= 5;
                contentStream.setLineWidth(0.5f);
                contentStream.moveTo(margin, yPosition);
                contentStream.lineTo(margin + 320, yPosition);
                contentStream.stroke();
                yPosition -= 10;
                
                List<ElectionResultsDto.CandidateResultDto> sortedCandidates = results.getCandidateResults().stream()
                        .sorted(Comparator.comparingInt(ElectionResultsDto.CandidateResultDto::getVoteCount).reversed())
                        .toList();
                
                int rank = 1;
                for (ElectionResultsDto.CandidateResultDto candidate : sortedCandidates) {
                    // Check if we need a new page
                    if (yPosition < 100) {
                        contentStream.close(); // Close current page
                        
                        // Create new page
                        PDPage newPage = new PDPage(PDRectangle.A4);
                        document.addPage(newPage);
                        contentStream = new PDPageContentStream(document, newPage);
                        yPosition = 750;
                        
                        // Add continuation header
                        addLeftAlignedText(contentStream, headerFont, 12, margin, yPosition, 
                                         "Candidate Results (continued)");
                        yPosition -= lineHeight * 2;
                        
                        // Re-add table headers for new page
                        addLeftAlignedText(contentStream, headerFont, 10, margin, yPosition, "Rank");
                        addLeftAlignedText(contentStream, headerFont, 10, margin + 40, yPosition, "Candidate");
                        addLeftAlignedText(contentStream, headerFont, 10, margin + 200, yPosition, "Votes");
                        addLeftAlignedText(contentStream, headerFont, 10, margin + 260, yPosition, "Percentage");
                        
                        yPosition -= 5;
                        contentStream.setLineWidth(0.5f);
                        contentStream.moveTo(margin, yPosition);
                        contentStream.lineTo(margin + 320, yPosition);
                        contentStream.stroke();
                        yPosition -= 10;
                    }
                    
                    // Highlight winner (rank 1)
                    boolean isWinner = (rank == 1);
                    PDFont candidateFont = isWinner ? headerFont : regularFont;
                    
                    // Rank
                    addLeftAlignedText(contentStream, candidateFont, 10, margin, yPosition, String.valueOf(rank));
                    
                    // Candidate Name (truncate if too long)
                    String candidateName = candidate.getCandidateName();
                    if (candidateName.length() > 25) {
                        candidateName = candidateName.substring(0, 22) + "...";
                    }
                    addLeftAlignedText(contentStream, candidateFont, 10, margin + 40, yPosition, candidateName);
                    
                    // Votes
                    addLeftAlignedText(contentStream, candidateFont, 10, margin + 200, yPosition, 
                                     String.valueOf(candidate.getVoteCount()));
                    
                    // Percentage
                    addLeftAlignedText(contentStream, candidateFont, 10, margin + 260, yPosition, 
                                     String.format("%.2f%%", candidate.getVotePercentage()));
                    
                    yPosition -= lineHeight;
                    rank++;
                }
                
                // ===== SUMMARY SECTION =====
                // Check if we need a new page for summary
                if (yPosition < 150) {
                    contentStream.close();
                    PDPage newPage = new PDPage(PDRectangle.A4);
                    document.addPage(newPage);
                    contentStream = new PDPageContentStream(document, newPage);
                    yPosition = 750;
                }
                
                yPosition -= sectionSpacing;
                addLeftAlignedText(contentStream, headerFont, 12, margin, yPosition, "SUMMARY");
                yPosition -= lineHeight * 1.5f;
                
                String winner = sortedCandidates.stream()
                        .findFirst()
                        .map(ElectionResultsDto.CandidateResultDto::getCandidateName)
                        .orElse("No winner");
                
                String[][] summaryInfo = {
                    {"Total Candidates:", String.valueOf(sortedCandidates.size())},
                    {"Winner:", winner},
                    {"Winning Votes:", String.valueOf(sortedCandidates.get(0).getVoteCount())},
                    {"Winning Percentage:", String.format("%.2f%%", sortedCandidates.get(0).getVotePercentage())}
                };
                
                for (String[] info : summaryInfo) {
                    addLeftAlignedText(contentStream, headerFont, 10, margin, yPosition, info[0]);
                    addLeftAlignedText(contentStream, regularFont, 10, margin + 100, yPosition, info[1]);
                    yPosition -= lineHeight;
                }
                
                // ===== FOOTER =====
                yPosition = 50;
                contentStream.setLineWidth(0.5f);
                contentStream.moveTo(margin, yPosition);
                contentStream.lineTo(pageWidth - margin, yPosition);
                contentStream.stroke();
                yPosition -= lineHeight;
                
                addCenteredText(contentStream, regularFont, 8, pageWidth, yPosition, 
                              "Generated by VoteEasy System - Confidential Election Report");
                
            } finally {
                // Always close the contentStream in finally block
                if (contentStream != null) {
                    contentStream.close();
                }
            }
            
            document.save(outputStream);
            byte[] pdfBytes = outputStream.toByteArray();
            
            return new ByteArrayResource(pdfBytes) {
                @Override
                public String getFilename() {
                    String cleanTitle = results.getElectionTitle().replaceAll("[^a-zA-Z0-9]", "_");
                    return "election_results_" + cleanTitle + ".pdf";
                }
            };
            
        } catch (IOException e) {
            log.error("Error generating PDF report: {}", e.getMessage());
            throw new ValidationException("Failed to generate PDF report");
        }
    }

    /**
     * Helper method for centered text
     */
    private void addCenteredText(PDPageContentStream contentStream, PDFont font, float fontSize, 
                               float pageWidth, float y, String text) throws IOException {
        contentStream.beginText();
        contentStream.setFont(font, fontSize);
        
        // Calculate text width and center it properly
        float textWidth = font.getStringWidth(text) / 1000 * fontSize;
        float x = (pageWidth - textWidth) / 2;
        
        contentStream.newLineAtOffset(x, y);
        
        // Handle text that might be too long
        if (text.length() > 80) {
            text = text.substring(0, 77) + "...";
        }
        
        contentStream.showText(text);
        contentStream.endText();
    }

    /**
     * Helper method for left-aligned text
     */
    private void addLeftAlignedText(PDPageContentStream contentStream, PDFont font, float fontSize, 
                                  float x, float y, String text) throws IOException {
        contentStream.beginText();
        contentStream.setFont(font, fontSize);
        contentStream.newLineAtOffset(x, y);
        
        // Handle text that might be too long
        if (text.length() > 80) {
            text = text.substring(0, 77) + "...";
        }
        
        contentStream.showText(text);
        contentStream.endText();
    }

    // ============ EXCEL GENERATION (REAL .XLSX FILES) ============

    /**
     * Generate real Excel .xlsx file using Apache POI.
     */
    private Resource generateExcelReport(ElectionResultsDto results) {
        try (Workbook workbook = new XSSFWorkbook(); 
             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            
            // Create sheet
            Sheet sheet = workbook.createSheet("Election Results");
            
            // Create styles
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle titleStyle = createTitleStyle(workbook);
            CellStyle dataStyle = createDataStyle(workbook);
            CellStyle summaryStyle = createSummaryStyle(workbook);
            CellStyle winnerStyle = createWinnerStyle(workbook);
            
            int rowNum = 0;
            
            // Title Row
            Row titleRow = sheet.createRow(rowNum++);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("Election Results - " + results.getElectionTitle());
            titleCell.setCellStyle(titleStyle);
            sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(0, 0, 0, 4));
            
            rowNum++; // Empty row
            
            // Election Information
            Row infoRow1 = sheet.createRow(rowNum++);
            infoRow1.createCell(0).setCellValue("Description:");
            infoRow1.createCell(1).setCellValue(results.getElectionDescription());
            
            Row infoRow2 = sheet.createRow(rowNum++);
            infoRow2.createCell(0).setCellValue("Period:");
            infoRow2.createCell(1).setCellValue(results.getStartTime().format(DATE_FORMATTER) + " to " + 
                                              results.getEndTime().format(DATE_FORMATTER));
            
            Row infoRow3 = sheet.createRow(rowNum++);
            infoRow3.createCell(0).setCellValue("Total Votes:");
            infoRow3.createCell(1).setCellValue(results.getTotalVotes());
            
            Row infoRow4 = sheet.createRow(rowNum++);
            infoRow4.createCell(0).setCellValue("Report Generated:");
            infoRow4.createCell(1).setCellValue(results.getGeneratedAt().format(DATE_FORMATTER));
            
            rowNum++; // Empty row
            
            // Table Header
            Row headerRow = sheet.createRow(rowNum++);
            String[] headers = {"Rank", "Candidate Name", "Description", "Votes", "Percentage"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }
            
            // Candidate Data (sorted by votes)
            List<ElectionResultsDto.CandidateResultDto> sortedCandidates = results.getCandidateResults().stream()
                    .sorted(Comparator.comparingInt(ElectionResultsDto.CandidateResultDto::getVoteCount).reversed())
                    .toList();
            
            int rank = 1;
            for (ElectionResultsDto.CandidateResultDto candidate : sortedCandidates) {
                Row row = sheet.createRow(rowNum++);
                
                // Rank
                row.createCell(0).setCellValue(rank);
                row.createCell(1).setCellValue(candidate.getCandidateName());
                row.createCell(2).setCellValue(candidate.getCandidateDescription() != null ? 
                    candidate.getCandidateDescription() : "");
                row.createCell(3).setCellValue(candidate.getVoteCount());
                row.createCell(4).setCellValue(candidate.getVotePercentage());
                
                // Apply styles - highlight winner
                CellStyle rowStyle = (rank == 1) ? winnerStyle : dataStyle;
                for (int i = 0; i < 5; i++) {
                    row.getCell(i).setCellStyle(rowStyle);
                }
                
                rank++;
            }
            
            rowNum++; // Empty row
            
            // Summary Section
            Row summaryRow1 = sheet.createRow(rowNum++);
            summaryRow1.createCell(0).setCellValue("Summary");
            summaryRow1.getCell(0).setCellStyle(summaryStyle);
            
            Row summaryRow2 = sheet.createRow(rowNum++);
            summaryRow2.createCell(0).setCellValue("Total Candidates:");
            summaryRow2.createCell(1).setCellValue(sortedCandidates.size());
            
            Row summaryRow3 = sheet.createRow(rowNum++);
            summaryRow3.createCell(0).setCellValue("Winner:");
            String winner = sortedCandidates.stream()
                    .findFirst()
                    .map(ElectionResultsDto.CandidateResultDto::getCandidateName)
                    .orElse("No winner");
            summaryRow3.createCell(1).setCellValue(winner);
            
            Row summaryRow4 = sheet.createRow(rowNum++);
            summaryRow4.createCell(0).setCellValue("Winning Votes:");
            summaryRow4.createCell(1).setCellValue(sortedCandidates.get(0).getVoteCount());
            
            Row summaryRow5 = sheet.createRow(rowNum++);
            summaryRow5.createCell(0).setCellValue("Winning Percentage:");
            summaryRow5.createCell(1).setCellValue(sortedCandidates.get(0).getVotePercentage());
            
            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }
            
            workbook.write(outputStream);
            return new ByteArrayResource(outputStream.toByteArray());
            
        } catch (IOException e) {
            log.error("Error generating Excel report: {}", e.getMessage());
            throw new ValidationException("Failed to generate Excel report");
        }
    }

    /**
     * Create header cell style for Excel.
     */
    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    /**
     * Create title cell style for Excel.
     */
    private CellStyle createTitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 14);
        font.setColor(IndexedColors.DARK_BLUE.getIndex());
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    /**
     * Create data cell style for Excel.
     */
    private CellStyle createDataStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        style.setBorderBottom(BorderStyle.THIN);
        return style;
    }

    /**
     * Create winner cell style for Excel.
     */
    private CellStyle createWinnerStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.DARK_GREEN.getIndex());
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.LIGHT_GREEN.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        return style;
    }

    /**
     * Create summary cell style for Excel.
     */
    private CellStyle createSummaryStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.DARK_GREEN.getIndex());
        style.setFont(font);
        return style;
    }

 // ============ FIXED CSV GENERATION ============

    /**
     * Generate professional CSV report with guaranteed date formatting
     */
    private Resource generateCsvReport(ElectionResultsDto results) {
        try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
             PrintWriter writer = new PrintWriter(outputStream, true)) { // autoFlush true
            
            log.info("Generating CSV report for election: {}", results.getElectionTitle());
            
            // ===== HEADER SECTION =====
            writer.println("ELECTION RESULTS REPORT");
            writer.println(); // empty line
            writer.println("Election Information");
            writer.println("====================");
            
            // Basic election info - with explicit null checks
            writer.print("Title,");
            writer.println(escapeCsv(results.getElectionTitle() != null ? results.getElectionTitle() : "Unknown"));
            
            writer.print("Description,");
            writer.println(escapeCsv(results.getElectionDescription() != null ? results.getElectionDescription() : "No description"));
            
            // Date handling with explicit formatting
            writer.print("Start Time,");
            if (results.getStartTime() != null) {
                writer.println(results.getStartTime().format(DATE_FORMATTER));
            } else {
                writer.println("Not specified");
            }
            
            writer.print("End Time,");
            if (results.getEndTime() != null) {
                writer.println(results.getEndTime().format(DATE_FORMATTER));
            } else {
                writer.println("Not specified");
            }
            
            writer.print("Total Votes,");
            writer.println(results.getTotalVotes());
            
            writer.print("Report Generated,");
            if (results.getGeneratedAt() != null) {
                writer.println(results.getGeneratedAt().format(DATE_FORMATTER));
            } else {
                writer.println(java.time.LocalDateTime.now().format(DATE_FORMATTER));
            }
            
            writer.println(); // empty line
            
            // ===== CANDIDATE RESULTS SECTION =====
            writer.println("Candidate Results");
            writer.println("=================");
            writer.println("Rank,Candidate Name,Description,Votes,Percentage");
            
            if (results.getCandidateResults() != null && !results.getCandidateResults().isEmpty()) {
                List<ElectionResultsDto.CandidateResultDto> sortedCandidates = results.getCandidateResults().stream()
                        .sorted(Comparator.comparingInt(ElectionResultsDto.CandidateResultDto::getVoteCount).reversed())
                        .toList();
                
                int rank = 1;
                for (ElectionResultsDto.CandidateResultDto candidate : sortedCandidates) {
                    writer.print(rank++);
                    writer.print(",");
                    writer.print(escapeCsv(candidate.getCandidateName() != null ? candidate.getCandidateName() : "Unknown"));
                    writer.print(",");
                    writer.print(escapeCsv(candidate.getCandidateDescription() != null ? candidate.getCandidateDescription() : ""));
                    writer.print(",");
                    writer.print(candidate.getVoteCount());
                    writer.print(",");
                    writer.printf("%.2f%%", candidate.getVotePercentage());
                    writer.println(); // end of line
                }
            } else {
                writer.println("1,No candidates available,,0,0.00%");
            }
            
            writer.println(); // empty line
            
            // ===== SUMMARY SECTION =====
            writer.println("Summary");
            writer.println("=======");
            
            if (results.getCandidateResults() != null && !results.getCandidateResults().isEmpty()) {
                List<ElectionResultsDto.CandidateResultDto> sortedCandidates = results.getCandidateResults().stream()
                        .sorted(Comparator.comparingInt(ElectionResultsDto.CandidateResultDto::getVoteCount).reversed())
                        .toList();
                
                writer.print("Total Candidates,");
                writer.println(sortedCandidates.size());
                
                writer.print("Winner,");
                String winner = sortedCandidates.get(0).getCandidateName() != null ? 
                    sortedCandidates.get(0).getCandidateName() : "No winner";
                writer.println(escapeCsv(winner));
                
                writer.print("Winning Votes,");
                writer.println(sortedCandidates.get(0).getVoteCount());
                
                writer.print("Winning Percentage,");
                writer.printf("%.2f%%", sortedCandidates.get(0).getVotePercentage());
                writer.println();
                
            } else {
                writer.println("Total Candidates,0");
                writer.println("Winner,No winner");
                writer.println("Winning Votes,0");
                writer.println("Winning Percentage,0.00%");
            }
            
            writer.println(); // empty line
            writer.println("Generated by VoteEasy System");
            
            writer.flush();
            
            // Debug: Print the CSV content to logs
            String csvContent = outputStream.toString();
            log.info("Generated CSV content:\n{}", csvContent);
            
            return new ByteArrayResource(outputStream.toByteArray()) {
                @Override
                public String getFilename() {
                    String title = results.getElectionTitle() != null ? results.getElectionTitle() : "election";
                    String cleanTitle = title.replaceAll("[^a-zA-Z0-9.-]", "_");
                    return "election_results_" + cleanTitle + ".csv";
                }
                
                @Override
                public String getDescription() {
                    return "Election results in CSV format";
                }
            };
            
        } catch (Exception e) {
            log.error("Error generating CSV report: {}", e.getMessage(), e);
            throw new ValidationException("Failed to generate CSV report: " + e.getMessage());
        }
    }
    /**
     * Escape CSV special characters.
     */
    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}