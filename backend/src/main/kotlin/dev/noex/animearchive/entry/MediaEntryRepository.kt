package dev.noex.animearchive.entry

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param

interface MediaEntryRepository : JpaRepository<MediaEntry, Long> {

    fun findAllByOrderByCategoryAscListYearAscYearNumberAsc(): List<MediaEntry>

    fun existsByCategoryAndListYearAndTitle(category: Category, listYear: Int, title: String): Boolean

    @Query("select coalesce(max(e.overallNumber), 0) from MediaEntry e where e.category = :category")
    fun maxOverallNumber(@Param("category") category: Category): Int

    @Query(
        "select coalesce(max(e.yearNumber), 0) from MediaEntry e " +
            "where e.category = :category and e.listYear = :listYear"
    )
    fun maxYearNumber(@Param("category") category: Category, @Param("listYear") listYear: Int): Int

    @Modifying
    @Query(
        "update MediaEntry e set e.overallNumber = e.overallNumber - 1 " +
            "where e.category = :category and e.overallNumber > :removedNumber"
    )
    fun closeOverallNumberGap(@Param("category") category: Category, @Param("removedNumber") removedNumber: Int)

    @Modifying
    @Query(
        "update MediaEntry e set e.yearNumber = e.yearNumber - 1 " +
            "where e.category = :category and e.listYear = :listYear and e.yearNumber > :removedNumber"
    )
    fun closeYearNumberGap(
        @Param("category") category: Category,
        @Param("listYear") listYear: Int,
        @Param("removedNumber") removedNumber: Int,
    )
}
