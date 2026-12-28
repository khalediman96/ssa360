/**
 * Individual executive KPI ring — defined on `OrbitModel.ringOrder` in
 * `buildIndividualOrbit` (`INDIVIDUAL_EXECUTIVE_KPI_RING_ORDER`).
 * The orbit UI always renders the full ring (same as household); it is not
 * filtered by the active detail tab. Home visits (module 6) are household-only.
 */
export { INDIVIDUAL_EXECUTIVE_KPI_RING_ORDER } from "@/lib/orbit/orbit-types";