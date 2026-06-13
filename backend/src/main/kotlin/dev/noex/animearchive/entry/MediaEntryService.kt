package dev.noex.animearchive.entry

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.NoSuchElementException

@Service
class MediaEntryService(private val repository: MediaEntryRepository) {

    @Transactional(readOnly = true)
    fun findAll(): List<MediaEntry> = repository.findAllByOrderByCategoryAscListYearAscYearNumberAsc()

    @Transactional(readOnly = true)
    fun findById(id: Long): MediaEntry =
        repository.findById(id).orElseThrow { NoSuchElementException("Eintrag $id nicht gefunden.") }

    @Transactional
    fun create(request: MediaEntryRequest): MediaEntry {
        if (repository.existsByCategoryAndListYearAndTitle(request.category, request.listYear, request.title)) {
            throw IllegalArgumentException(
                "\"${request.title}\" existiert bereits in ${request.category.label}/${request.listYear}."
            )
        }

        val entry = MediaEntry(
            category = request.category,
            title = request.title.trim(),
            listYear = request.listYear,
            entryDate = request.entryDate,
            score = request.score,
            description = request.description,
            imageUrl = request.imageUrl,
            overallNumber = repository.maxOverallNumber(request.category) + 1,
            yearNumber = repository.maxYearNumber(request.category, request.listYear) + 1,
        )
        applySeriesFields(entry, request)
        return repository.save(entry)
    }

    @Transactional
    fun update(id: Long, request: MediaEntryRequest): MediaEntry {
        val entry = findById(id)

        val movedToOtherGroup = entry.category != request.category || entry.listYear != request.listYear
        if (movedToOtherGroup) {
            repository.closeOverallNumberGap(entry.category, entry.overallNumber)
            repository.closeYearNumberGap(entry.category, entry.listYear, entry.yearNumber)
            entry.overallNumber = repository.maxOverallNumber(request.category) + 1
            entry.yearNumber = repository.maxYearNumber(request.category, request.listYear) + 1
        }

        if ((movedToOtherGroup || entry.title != request.title) &&
            repository.existsByCategoryAndListYearAndTitle(request.category, request.listYear, request.title.trim()) &&
            !(entry.category == request.category && entry.listYear == request.listYear && entry.title == request.title.trim())
        ) {
            throw IllegalArgumentException(
                "\"${request.title}\" existiert bereits in ${request.category.label}/${request.listYear}."
            )
        }

        entry.category = request.category
        entry.title = request.title.trim()
        entry.listYear = request.listYear
        entry.entryDate = request.entryDate
        entry.score = request.score
        entry.description = request.description
        entry.imageUrl = request.imageUrl
        applySeriesFields(entry, request)
        return repository.save(entry)
    }

    @Transactional
    fun delete(id: Long) {
        val entry = findById(id)
        repository.delete(entry)
        repository.closeOverallNumberGap(entry.category, entry.overallNumber)
        repository.closeYearNumberGap(entry.category, entry.listYear, entry.yearNumber)
    }

    private fun applySeriesFields(entry: MediaEntry, request: MediaEntryRequest) {
        if (request.category.hasSeriesFields) {
            entry.episodes = request.episodes ?: 0
            entry.seasons = request.seasons ?: 0
            val status = request.status ?: Status.UNKNOWN
            entry.status = status
            entry.continuationNote =
                if (status == Status.FINISHED || status == Status.CANCELLED) null
                else request.continuationNote?.ifBlank { null }
        } else {
            entry.episodes = null
            entry.seasons = null
            entry.status = null
            entry.continuationNote = null
        }
    }
}
