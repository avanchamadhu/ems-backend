package com.ems.repository;

import com.ems.entity.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OfferRepository extends JpaRepository<Offer, Long> {
    List<Offer> findByStatus(Offer.OfferStatus status);
    List<Offer> findByCandidateId(Long candidateId);
    long countByStatus(Offer.OfferStatus status);
}
