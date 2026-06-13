package dev.noex.animearchive.auth

import jakarta.validation.constraints.NotBlank
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.security.MessageDigest

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val adminProperties: AdminProperties,
    private val jwtService: JwtService,
) {

    @PostMapping("/login")
    fun login(@RequestBody request: LoginRequest): ResponseEntity<Any> {
        val usernameOk = constantTimeEquals(request.username, adminProperties.username)
        val passwordOk = constantTimeEquals(request.password, adminProperties.password)
        if (!usernameOk || !passwordOk) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(mapOf("message" to "Benutzername oder Passwort falsch."))
        }
        val tokenInfo = jwtService.createToken(request.username)
        return ResponseEntity.ok(
            mapOf(
                "token" to tokenInfo.token,
                "expiresAt" to tokenInfo.expiresAt.toString(),
                "username" to request.username,
            )
        )
    }

    private fun constantTimeEquals(a: String, b: String): Boolean =
        MessageDigest.isEqual(a.toByteArray(Charsets.UTF_8), b.toByteArray(Charsets.UTF_8))
}

data class LoginRequest(
    @field:NotBlank val username: String,
    @field:NotBlank val password: String,
)
