import { forwardRef, Inject, Injectable } from '@nestjs/common';
// import { OrdersService } from 'src/orders/orders.service';
import { EVENT_PUBLISHER } from 'src/core/tokens';

type EventPublisher = {
    publish: (event: string, payload: any) => void;
};

@Injectable()
export class NotificationsService {
    constructor(
            // @Inject(forwardRef(() => OrdersService))
            // private readonly ordersService: OrdersService
            @Inject(EVENT_PUBLISHER)
            private readonly plublisher: EventPublisher
    ) {}

    notify(event: string, payload: any) {
    console.log(`[NOTIFY] ${event}`, payload);
    this.plublisher.publish(event, payload);
    return { ok: true };
  }
}
