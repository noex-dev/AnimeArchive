package dev.noex.animearchive.backup

import com.fasterxml.jackson.databind.JsonNode
import dev.noex.animearchive.entry.Category
import dev.noex.animearchive.entry.MediaEntry
import dev.noex.animearchive.entry.MediaEntryRepository
import dev.noex.animearchive.entry.Status
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDate
import java.time.format.DateTimeFormatter

@Service
class BackupService(private val repository: MediaEntryRepository) {

    private val log = LoggerFactory.getLogger(javaClass)
    private val isoDate: DateTimeFormatter = DateTimeFormatter.ISO_LOCAL_DATE

    @Transactional(readOnly = true)
    fun export(): Map<String, Any> {
        val result = LinkedHashMap<String, Any>()
        val byCategory = repository.findAllByOrderByCategoryAscListYearAscYearNumberAsc()
            .groupBy { it.category }

        for (category in Category.entries) {
            val years = byCategory[category] ?: continue
            val categoryNode = LinkedHashMap<String, Any>()
            for ((year, entries) in years.groupBy { it.listYear }.toSortedMap()) {
                val yearNode = LinkedHashMap<String, Any>()
                for (entry in entries.sortedBy { it.yearNumber }) {
                    yearNode[entry.title] = toBackupJson(entry)
                }
                categoryNode[year.toString()] = yearNode
            }
            result[category.label] = categoryNode
        }
        return result
    }

    fun parse(root: JsonNode): List<MediaEntry> {
        require(root.isObject) { "Backup muss ein JSON-Objekt sein." }

        val entries = mutableListOf<MediaEntry>()
        root.fields().forEach { (categoryLabel, yearsNode) ->
            val category = Category.fromLabel(categoryLabel)
            require(yearsNode.isObject) { "Erwarte Jahres-Objekt unter \"$categoryLabel\"." }
            yearsNode.fields().forEach { (yearKey, titlesNode) ->
                val year = yearKey.toIntOrNull()
                    ?: throw IllegalArgumentException("Ungültiges Jahr \"$yearKey\" in \"$categoryLabel\".")
                require(titlesNode.isObject) { "Erwarte Titel-Objekt unter \"$categoryLabel/$yearKey\"." }
                titlesNode.fields().forEach { (title, node) ->
                    entries += fromBackupJson(category, year, title, node)
                }
            }
        }
        return entries
    }

    @Transactional
    fun restore(root: JsonNode): Int {
        val entries = parse(root)
        repository.deleteAllInBatch()
        repository.flush()
        repository.saveAll(entries)
        log.info("Restore abgeschlossen: {} Einträge eingespielt.", entries.size)
        return entries.size
    }

    private fun toBackupJson(entry: MediaEntry): Map<String, Any> {
        val node = LinkedHashMap<String, Any>()
        node["year"] = entry.listYear
        node["entryDate"] = entry.entryDate.format(isoDate)
        node["score"] = entry.score
        node["description"] = entry.description
        node["imageUrl"] = entry.imageUrl
        node["overallNumber"] = entry.overallNumber
        node["yearNumber"] = entry.yearNumber
        entry.episodes?.let { node["episodes"] = it }
        entry.seasons?.let { node["seasons"] = it }
        entry.status?.let { node["status"] = it.label }
        entry.continuationNote?.let { node["continuationNote"] = it }
        return node
    }

    private fun fromBackupJson(category: Category, year: Int, title: String, node: JsonNode): MediaEntry {
        val score = node.path("score").asInt(0)
        require(score in 1..10) { "Eintrag \"$title\": score muss zwischen 1 und 10 liegen (war $score)." }

        return MediaEntry(
            category = category,
            title = title,
            listYear = year,
            entryDate = LocalDate.parse(node.path("entryDate").asText(), isoDate),
            score = score,
            description = node.path("description").asText(),
            imageUrl = node.path("imageUrl").asText(""),
            overallNumber = node.path("overallNumber").asInt(0),
            yearNumber = node.path("yearNumber").asInt(0),
            episodes = node.get("episodes")?.asInt(),
            seasons = node.get("seasons")?.asInt(),
            status = node.get("status")?.asText()?.ifBlank { null }?.let(Status::fromLabel),
            continuationNote = node.get("continuationNote")?.asText()?.ifBlank { null },
        )
    }
}
