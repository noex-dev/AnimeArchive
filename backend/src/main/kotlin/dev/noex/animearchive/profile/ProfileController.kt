package dev.noex.animearchive.profile

import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/profile")
class ProfileController(private val repository: ProfileRepository) {

    private val maxAvatarLength = 1_500_000

    @GetMapping
    fun get(): Profile = load()

    @PutMapping
    @Transactional
    fun update(@RequestBody request: ProfileRequest): ResponseEntity<Any> {
        val name = request.displayName.trim()
        if (name.isEmpty()) {
            return ResponseEntity.badRequest().body(mapOf("message" to "Display name must not be empty."))
        }
        val avatar = request.avatarDataUrl?.takeIf { it.isNotBlank() }
        if (avatar != null && (avatar.length > maxAvatarLength || !avatar.startsWith("data:image/"))) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(mapOf("message" to "Avatar must be a data:image URL below the size limit."))
        }

        val profile = load()
        profile.displayName = name
        profile.avatarDataUrl = avatar
        return ResponseEntity.ok(repository.save(profile))
    }

    private fun load(): Profile =
        repository.findById(1).orElseGet { repository.save(Profile()) }
}
