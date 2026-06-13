package dev.noex.animearchive

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.context.properties.ConfigurationPropertiesScan
import org.springframework.boot.runApplication

@SpringBootApplication
@ConfigurationPropertiesScan
class AnimeArchiveApplication

fun main(args: Array<String>) {
    runApplication<AnimeArchiveApplication>(*args)
}
