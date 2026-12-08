import type { InboxDemoVisit } from "@/components/mock/MockInboxSettleDemo"
import type { AppScreenDataset } from "@/lib/app-screen-mock"
import { VISIT_PREPAYMENT_DEMO, VISIT_WITHOUT_PREPAYMENT_DEMO } from "@/lib/launch-demo-fixture"

/**
 * The Inbox demo's visits, named from the same localized fixture as the
 * calendar. The first one carries the prepayment (`VISIT_PREPAYMENT_DEMO`);
 * the homepage shows both, `/install` only the first.
 */
export function buildInboxDemoVisits(dataset: AppScreenDataset): [InboxDemoVisit, InboxDemoVisit] {
  return [
    {
      ...VISIT_PREPAYMENT_DEMO,
      serviceName: dataset.base.services.find((service) => service.nameKey.endsWith(".ic3"))?.name
        ?? dataset.base.services[0].name,
      clientName: dataset.base.clients[2] ?? dataset.base.clients[0],
    },
    {
      ...VISIT_WITHOUT_PREPAYMENT_DEMO,
      serviceName: dataset.base.services[0].name,
      clientName: dataset.base.clients[0],
    },
  ]
}
