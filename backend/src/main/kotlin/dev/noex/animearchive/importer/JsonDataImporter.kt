package dev.noex.animearchive.importer

import com.fasterxml.jackson.databind.ObjectMapper
import dev.noex.animearchive.backup.BackupService
import dev.noex.animearchive.entry.MediaEntryRepository
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import java.nio.file.Files
import java.nio.file.Path

@Component
class JsonDataImporter(
    private val repository: MediaEntryRepository,
    private val backupService: BackupService,
    private val objectMapper: ObjectMapper,
    @Value("\${animearchive.import-file}") private val importFile: String,
) : ApplicationRunner {

    private val log = LoggerFactory.getLogger(javaClass)

    @Transactional
    override fun run(args: ApplicationArguments) {
        if (repository.count() > 0) {
            log.info("Datenbank enthält bereits {} Einträge — Seed-Import übersprungen.", repository.count())
            return
        }

        val path = Path.of(importFile)
        if (!Files.exists(path)) {
            log.warn("Seed-Datei {} nicht gefunden — starte mit leerer Datenbank.", path)
            return
        }

        val entries = backupService.parse(objectMapper.readTree(Files.readString(path)))
        repository.saveAll(entries)
        log.info("Seed-Import abgeschlossen: {} Einträge aus {} importiert.", entries.size, path)
    }
}
