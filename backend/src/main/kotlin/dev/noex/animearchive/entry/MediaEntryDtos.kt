package dev.noex.animearchive.entry

import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.PositiveOrZero
import java.time.LocalDate

data class MediaEntryRequest(
    @field:NotNull
    val category: Category,

    @field:NotBlank(message = "Title must not be empty.")
    val title: String,

    @field:NotNull
    val listYear: Int,

    @field:NotNull
    val entryDate: LocalDate,

    @field:Min(value = 1, message = "Score must be between 1 and 10.")
    @field:Max(value = 10, message = "Score must be between 1 and 10.")
    val score: Int,

    @field:NotBlank(message = "Description must not be empty.")
    val description: String,

    val imageUrl: String = "",

    @field:PositiveOrZero(message = "Episode count cannot be negative.")
    val episodes: Int? = null,

    @field:PositiveOrZero(message = "Season count cannot be negative.")
    val seasons: Int? = null,

    val status: Status? = null,

    val continuationNote: String? = null,
)
