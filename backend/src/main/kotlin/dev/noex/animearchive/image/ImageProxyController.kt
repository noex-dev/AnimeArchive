package dev.noex.animearchive.image

import org.slf4j.LoggerFactory
import org.springframework.http.CacheControl
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.URI
import java.time.Duration

@RestController
class ImageProxyController {

    private val log = LoggerFactory.getLogger(javaClass)
    private val timeout = Duration.ofSeconds(8)
    private val maxBytes = 8 * 1024 * 1024

    @GetMapping("/api/image")
    fun proxy(@RequestParam url: String): ResponseEntity<ByteArray> {
        val uri = runCatching { URI.create(url) }.getOrNull()
            ?: return ResponseEntity.badRequest().build()

        if (uri.scheme?.lowercase() !in setOf("http", "https") || uri.host.isNullOrBlank()) {
            return ResponseEntity.badRequest().build()
        }
        if (isBlockedHost(uri.host)) {
            log.warn("Bild-Proxy: blockierte Ziel-Adresse {}", uri.host)
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build()
        }

        return runCatching { fetch(uri) }.getOrElse {
            log.warn("Bild-Proxy: Abruf von {} fehlgeschlagen: {}", uri.host, it.message)
            ResponseEntity.status(HttpStatus.BAD_GATEWAY).build()
        }
    }

    private fun fetch(uri: URI): ResponseEntity<ByteArray> {
        val connection = (uri.toURL().openConnection() as HttpURLConnection).apply {
            connectTimeout = timeout.toMillis().toInt()
            readTimeout = timeout.toMillis().toInt()
            instanceFollowRedirects = false
            setRequestProperty("User-Agent", "AnimeArchive-ImageProxy")
            setRequestProperty("Accept", "image/*")
        }

        try {
            if (connection.responseCode != HttpURLConnection.HTTP_OK) {
                return ResponseEntity.status(HttpStatus.BAD_GATEWAY).build()
            }
            val contentType = connection.contentType?.let(MediaType::parseMediaType)
            if (contentType == null || contentType.type != "image") {
                return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE).build()
            }

            val bytes = connection.inputStream.use { input ->
                val buffer = input.readNBytes(maxBytes + 1)
                if (buffer.size > maxBytes) {
                    return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).build()
                }
                buffer
            }

            return ResponseEntity.ok()
                .contentType(contentType)
                .cacheControl(CacheControl.maxAge(Duration.ofDays(7)).cachePublic())
                .body(bytes)
        } finally {
            connection.disconnect()
        }
    }

    private fun isBlockedHost(host: String): Boolean =
        runCatching {
            InetAddress.getAllByName(host).any { addr ->
                addr.isAnyLocalAddress || addr.isLoopbackAddress || addr.isLinkLocalAddress ||
                    addr.isSiteLocalAddress || addr.isMulticastAddress
            }
        }.getOrDefault(true)
}
