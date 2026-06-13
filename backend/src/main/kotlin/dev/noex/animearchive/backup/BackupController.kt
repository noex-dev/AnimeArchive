package dev.noex.animearchive.backup

import com.fasterxml.jackson.databind.JsonNode
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api")
class BackupController(private val backupService: BackupService) {

    @GetMapping("/export")
    fun export(): ResponseEntity<Map<String, Any>> =
        ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"animearchive-backup.json\"")
            .contentType(MediaType.APPLICATION_JSON)
            .body(backupService.export())

    @PostMapping("/restore")
    fun restore(@RequestBody backup: JsonNode): ResponseEntity<Map<String, Any>> {
        val count = backupService.restore(backup)
        return ResponseEntity.ok(mapOf("restored" to count, "message" to "Restore successful."))
    }
}
