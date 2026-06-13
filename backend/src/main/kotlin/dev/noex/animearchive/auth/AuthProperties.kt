package dev.noex.animearchive.auth

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "animearchive.admin")
data class AdminProperties(
    val username: String,
    val password: String,
)

@ConfigurationProperties(prefix = "animearchive.jwt")
data class JwtProperties(
    val secret: String,
    val expirationHours: Long = 24,
)
