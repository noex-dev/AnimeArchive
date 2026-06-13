package dev.noex.animearchive.auth

import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.stereotype.Service
import java.time.Instant
import java.time.temporal.ChronoUnit
import java.util.Date

@Service
class JwtService(private val properties: JwtProperties) {

    private val key = Keys.hmacShaKeyFor(properties.secret.toByteArray(Charsets.UTF_8))

    fun createToken(username: String): TokenInfo {
        val expiresAt = Instant.now().plus(properties.expirationHours, ChronoUnit.HOURS)
        val token = Jwts.builder()
            .subject(username)
            .issuedAt(Date())
            .expiration(Date.from(expiresAt))
            .signWith(key)
            .compact()
        return TokenInfo(token, expiresAt)
    }

    fun validate(token: String): String? =
        try {
            Jwts.parser().verifyWith(key).build().parseSignedClaims(token).payload.subject
        } catch (e: Exception) {
            null
        }
}

data class TokenInfo(val token: String, val expiresAt: Instant)
