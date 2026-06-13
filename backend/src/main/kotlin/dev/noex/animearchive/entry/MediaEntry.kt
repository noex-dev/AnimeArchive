package dev.noex.animearchive.entry

import jakarta.persistence.Column
import jakarta.persistence.Convert
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.LocalDate

@Entity
@Table(name = "media_entry")
class MediaEntry(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Convert(converter = CategoryConverter::class)
    @Column(nullable = false)
    var category: Category,

    @Column(nullable = false)
    var title: String,

    @Column(name = "list_year", nullable = false)
    var listYear: Int,

    @Column(name = "entry_date", nullable = false)
    var entryDate: LocalDate,

    @Column(nullable = false)
    var score: Int,

    @Column(nullable = false, columnDefinition = "text")
    var description: String,

    @Column(name = "image_url", nullable = false, columnDefinition = "text")
    var imageUrl: String,

    @Column(name = "overall_number", nullable = false)
    var overallNumber: Int = 0,

    @Column(name = "year_number", nullable = false)
    var yearNumber: Int = 0,

    var episodes: Int? = null,

    var seasons: Int? = null,

    @Convert(converter = StatusConverter::class)
    var status: Status? = null,

    @Column(name = "continuation_note", columnDefinition = "text")
    var continuationNote: String? = null,
)
