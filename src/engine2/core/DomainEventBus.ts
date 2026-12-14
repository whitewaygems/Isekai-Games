import { GameState } from '../../types/game';
import {
  DomainEvent,
  DomainEventBusState,
  DomainEventType
} from '../types';

export interface DomainEventSubscriber {
  subscriberId: string;
  order: number;
  eventTypes: DomainEventType[] | '*';
  handle: (event: DomainEvent, state: GameState, publishFollowUp: (ev: Omit<DomainEvent, 'eventId' | 'processingStatus' | 'processedBySubscribers' | 'recursionDepth'>) => void) => void;
}

const MAX_RECURSION_DEPTH = 3;
const MAX_EVENTS_PER_FLUSH = 120;
const MAX_RECENT_HISTORY = 60;
const MAX_PROCESSED_IDS = 300;

/**
 * Typed Durable Domain Event Bus (Phase 11 Section 9).
 * Separates simulation facts (Domain Events) from Player Events (Popups),
 * guarantees deterministic subscriber order, idempotent delivery, recursion prevention,
 * and storm throttling.
 */
export class DomainEventBus {
  private static subscribers: DomainEventSubscriber[] = [];
  private static sequenceCounter = 0;

  public static createInitialState(): DomainEventBusState {
    return {
      durableQueue: [],
      recentHistory: [],
      processedEventIds: [],
      totalPublished: 0,
      totalProcessed: 0,
      recursiveLoopsPrevented: 0,
      stormsThrottled: 0
    };
  }

  public static registerSubscriber(sub: DomainEventSubscriber): void {
    const idx = this.subscribers.findIndex((s) => s.subscriberId === sub.subscriberId);
    if (idx >= 0) {
      this.subscribers[idx] = sub;
    } else {
      this.subscribers.push(sub);
    }
    this.subscribers.sort((a, b) => a.order - b.order || a.subscriberId.localeCompare(b.subscriberId));
  }

  public static unregisterSubscriber(subscriberId: string): void {
    this.subscribers = this.subscribers.filter((s) => s.subscriberId !== subscriberId);
  }

  public static getSubscribers(): readonly DomainEventSubscriber[] {
    return this.subscribers;
  }

  public static publish(
    bus: DomainEventBusState,
    params: {
      eventId?: string;
      eventType: DomainEventType;
      causalOriginId: string;
      worldMonth: number;
      affectedEntityIds: string[];
      payloadVersion?: number;
      payload: Record<string, unknown>;
      recursionDepth?: number;
    }
  ): DomainEvent | null {
    const depth = params.recursionDepth ?? 0;
    if (depth > MAX_RECURSION_DEPTH) {
      bus.recursiveLoopsPrevented += 1;
      return null;
    }

    if (bus.durableQueue.length >= MAX_EVENTS_PER_FLUSH) {
      bus.stormsThrottled += 1;
      return null;
    }

    this.sequenceCounter += 1;
    const eventId =
      params.eventId ||
      `de_${params.worldMonth}_${params.eventType}_${bus.totalPublished + 1}_${this.sequenceCounter}`;

    // Idempotency check: never enqueue an event already queued or processed
    if (
      bus.processedEventIds.includes(eventId) ||
      bus.durableQueue.some((e) => e.eventId === eventId)
    ) {
      return null;
    }

    const event: DomainEvent = {
      eventId,
      eventType: params.eventType,
      causalOriginId: params.causalOriginId,
      worldMonth: params.worldMonth,
      affectedEntityIds: [...params.affectedEntityIds],
      payloadVersion: params.payloadVersion ?? 1,
      payload: { ...params.payload },
      processingStatus: 'PENDING',
      processedBySubscribers: [],
      recursionDepth: depth
    };

    bus.durableQueue.push(event);
    bus.totalPublished += 1;
    return event;
  }

  /**
   * Flushes pending durable Domain Events deterministically through all registered subscribers.
   * Each subscriber runs at most once per eventId (idempotent).
   */
  public static flush(bus: DomainEventBusState, state: GameState): number {
    let processedCount = 0;

    while (bus.durableQueue.length > 0 && processedCount < MAX_EVENTS_PER_FLUSH) {
      const event = bus.durableQueue.shift()!;
      if (bus.processedEventIds.includes(event.eventId)) {
        continue;
      }

      for (const sub of this.subscribers) {
        if (event.processedBySubscribers.includes(sub.subscriberId)) {
          continue;
        }
        const matches =
          sub.eventTypes === '*' || sub.eventTypes.includes(event.eventType);
        if (!matches) continue;

        event.processedBySubscribers.push(sub.subscriberId);
        sub.handle(event, state, (followUp) => {
          this.publish(bus, {
            eventType: followUp.eventType,
            causalOriginId: followUp.causalOriginId || event.eventId,
            worldMonth: followUp.worldMonth,
            affectedEntityIds: followUp.affectedEntityIds,
            payloadVersion: followUp.payloadVersion,
            payload: followUp.payload,
            recursionDepth: event.recursionDepth + 1
          });
        });
      }

      event.processingStatus = 'PROCESSED';
      bus.totalProcessed += 1;
      processedCount += 1;

      bus.processedEventIds.push(event.eventId);
      if (bus.processedEventIds.length > MAX_PROCESSED_IDS) {
        bus.processedEventIds.splice(0, bus.processedEventIds.length - MAX_PROCESSED_IDS);
      }

      bus.recentHistory.unshift(event);
      if (bus.recentHistory.length > MAX_RECENT_HISTORY) {
        bus.recentHistory.length = MAX_RECENT_HISTORY;
      }
    }

    if (bus.durableQueue.length > 0) {
      bus.stormsThrottled += 1;
    }

    return processedCount;
  }
}
