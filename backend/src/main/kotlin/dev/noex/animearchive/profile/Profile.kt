package dev.noex.animearchive.profile

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import org.springframework.data.jpa.repository.JpaRepository

@Entity
@Table(name = "app_profile")
class Profile(
    @Id
    var id: Int = 1,

    @Column(name = "display_name", nullable = false)
    var displayName: String = "Admin",

    @Column(name = "avatar_data_url", columnDefinition = "text")
    var avatarDataUrl: String? = null,
)

interface ProfileRepository : JpaRepository<Profile, Int>

data class ProfileRequest(
    val displayName: String,
    val avatarDataUrl: String?,
)
