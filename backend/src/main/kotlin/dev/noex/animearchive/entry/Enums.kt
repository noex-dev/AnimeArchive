package dev.noex.animearchive.entry

import com.fasterxml.jackson.annotation.JsonCreator
import com.fasterxml.jackson.annotation.JsonValue
import jakarta.persistence.AttributeConverter
import jakarta.persistence.Converter

enum class Category(@get:JsonValue val label: String) {
    ANIME("Anime"),
    MOVIE("Movie"),
    OVA("OVA");

    val hasSeriesFields: Boolean get() = this == ANIME

    companion object {
        @JvmStatic
        @JsonCreator
        fun fromLabel(value: String): Category =
            entries.find { it.label == value }
                ?: throw IllegalArgumentException("Unbekannte Kategorie: $value")
    }
}

enum class Status(@get:JsonValue val label: String) {
    FINISHED("Finished"),
    ONGOING("Ongoing"),
    ANNOUNCED("Announced"),
    CANCELLED("Cancelled"),
    UNKNOWN("Unknown");

    companion object {
        @JvmStatic
        @JsonCreator
        fun fromLabel(value: String): Status =
            entries.find { it.label == value }
                ?: throw IllegalArgumentException("Unbekannter Status: $value")
    }
}

@Converter
class CategoryConverter : AttributeConverter<Category, String> {
    override fun convertToDatabaseColumn(attribute: Category?): String? = attribute?.label
    override fun convertToEntityAttribute(dbData: String?): Category? = dbData?.let(Category::fromLabel)
}

@Converter
class StatusConverter : AttributeConverter<Status, String> {
    override fun convertToDatabaseColumn(attribute: Status?): String? = attribute?.label
    override fun convertToEntityAttribute(dbData: String?): Status? = dbData?.let(Status::fromLabel)
}
