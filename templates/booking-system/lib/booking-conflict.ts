/**
 * Booking slot conflict prevention for the starter.
 *
 * IMPORTANT — the booking form is client-only: choosing a slot does not
 * reserve it and nothing is persisted. A server-side Route Handler must
 * re-check availability against the authoritative datastore inside the same
 * transaction that inserts the booking, before confirming. Client-side
 * checks are a UX convenience only and must never be the last line of
 * defense.
 *
 * PRODUCTION: replace the in-memory map below with a database uniqueness
 * constraint on (business_id, service_id, start_date, start_time) — or a
 * row lock — and insert the booking in one transaction. The unique
 * constraint is what makes double-booking impossible across serverless
 * instances, retries and concurrent requests; an in-memory map only ever
 * protects a single process.
 */

export interface SlotConflictChecker {
  /**
   * Returns true when the requested slot is already booked or reserved.
   * In production this must be backed by the authoritative datastore, not
   * by per-process memory.
   */
  isSlotTaken(date: string, time: string, serviceId: string): boolean;
}

/**
 * In-memory checker for local demos and tests. It is intentionally
 * per-process: do not use it to protect live bookings on a serverless or
 * horizontally scaled deployment.
 */
export class InMemorySlotConflictChecker implements SlotConflictChecker {
  private readonly booked = new Set<string>();

  private key(date: string, time: string, serviceId: string): string {
    return `${date}|${time}|${serviceId}`;
  }

  isSlotTaken(date: string, time: string, serviceId: string): boolean {
    return this.booked.has(this.key(date, time, serviceId));
  }

  /**
   * Demo helper only: reserves a slot in this process. Returns false when
   * the slot is already taken. Production code should not call this; it
   * should attempt the transactional insert and let the database constraint
   * decide.
   */
  reserve(date: string, time: string, serviceId: string): boolean {
    const key = this.key(date, time, serviceId);
    if (this.booked.has(key)) return false;
    this.booked.add(key);
    return true;
  }

  /** Demo helper only: releases a reservation in this process. */
  release(date: string, time: string, serviceId: string): void {
    this.booked.delete(this.key(date, time, serviceId));
  }
}

/**
 * Singleton for the starter. Because each serverless instance has its own
 * memory, this is only useful for local demos and must not be used to
 * protect live bookings.
 */
export const slotConflictChecker = new InMemorySlotConflictChecker();