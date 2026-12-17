/**
 * Layer: pages > customer/Orders/OrderDetails
 * Purpose: one order with items, status, address, payment and support
 * Used by: App
 */

import { useState } from "react";
import { Badge, Button, Heading, Image, Text } from "@/components/atoms";
import { Alert, Breadcrumb, PriceTag } from "@/components/molecules";
import {
  Footer,
  Header,
  OrderSupport,
  OrderTracker,
} from "@/components/organisms";
import { ConfirmDialog, EmptyState, MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { accountLabel, formatCurrency, formatDay, roleHomePath } from "@/utils";
import type { OrderRecord } from "@/services/order";
import type { OrderDetailsProps } from "./OrderDetails.Types";
import {
  SUPPORT_TOPICS,
  buildOrderSteps,
  cancelCustomerOrder,
  createSupportTicket,
  isJustPlaced,
  loadOrderDetails,
  orderStatusLabel,
  reloadOrder,
} from "./OrderDetails.Services";
import styles from "./OrderDetails.Styles.module.css";

export function OrderDetails({
  onNavigate,
  params,
  search,
}: OrderDetailsProps) {
  const { user, signOut } = useAuth();
  const { itemCount } = useCart();
  const { show } = useToast();
  const orderId = params?.orderId;
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState(SUPPORT_TOPICS[0].value);
  const [message, setMessage] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const initial = loadOrderDetails(orderId, user?.id ?? "");
  const [order, setOrder] = useState<OrderRecord | null>(initial.order);

  if (!user) return null;

  const userId = user.id;
  const { brand, tagline, legal, columns } = initial;
  const justPlaced = isJustPlaced(search);
  const canCancel = Boolean(
    order && order.status !== "delivered" && order.status !== "cancelled",
  );

  function handleSearchSubmit(value: string) {
    const needle = value.trim();
    onNavigate(
      needle ? `/catalog?q=${encodeURIComponent(needle)}` : "/catalog",
    );
  }

  function handleCancel() {
    if (!order) return;
    try {
      const next = cancelCustomerOrder(order.id);
      setOrder(next);
      setConfirmOpen(false);
      show(`Order ${order.id} cancelled.`, "info");
    } catch (caught) {
      setConfirmOpen(false);
      show(
        caught instanceof Error
          ? caught.message
          : "Unable to cancel this order.",
        "danger",
      );
    }
  }

  function handleSupport() {
    if (!order) return;
    const label =
      SUPPORT_TOPICS.find((item) => item.value === topic)?.label ?? "Support";

    try {
      const next = createSupportTicket(order.id, label, message);
      setOrder(next);
      setMessage("");
      show("Support request sent.", "success");
    } catch (caught) {
      show(
        caught instanceof Error
          ? caught.message
          : "Unable to send the request.",
        "danger",
      );
    }
  }

  function handleRefresh() {
    if (!orderId) return;
    setOrder(reloadOrder(orderId, userId));
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  const header = (
    <Header
      brand={brand}
      cartCount={itemCount}
      cartLabel="Cart"
      accountLabel={accountLabel(user.name)}
      accountUser={user}
      signOutLabel="Sign out"
      searchValue={query}
      searchLabel="Search products"
      searchPlaceholder="Search for anything you need"
      searchSubmitLabel="Search"
      onSearch={setQuery}
      onSearchSubmit={handleSearchSubmit}
      onOpenCart={() => onNavigate("/cart")}
      onOpenAccount={() => onNavigate(roleHomePath(user.role))}
      onSignOut={handleSignOut}
    />
  );

  const footer = (
    <Footer brand={brand} tagline={tagline} columns={columns} legal={legal} />
  );

  if (!order) {
    return (
      <MainLayout header={header} footer={footer}>
        <div className={styles.root}>
          <EmptyState
            title="Order not found"
            body="We could not find this order for your account."
            actionLabel="Back to orders"
            onAction={() => onNavigate("/orders")}
          />
        </div>
      </MainLayout>
    );
  }

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  return (
    <MainLayout header={header} footer={footer}>
      <div className={styles.root}>
        <Breadcrumb
          label="Breadcrumb"
          items={[{ label: "Orders", href: "/orders" }, { label: order.id }]}
        />

        {justPlaced ? (
          <Alert tone="success" title="Order placed">
            Thank you {firstName}, we have received order {order.id}. You can
            track it below.
          </Alert>
        ) : null}

        <div className={styles.head}>
          <div className={styles.headText}>
            <Heading level={1} size="lg">
              Order {order.id}
            </Heading>
            <Text size="sm" tone="muted">
              Placed on {formatDay(order.placedAt)} | {order.itemCount} item
              {order.itemCount === 1 ? "" : "s"} |{" "}
              {orderStatusLabel(order.status)}
            </Text>
          </div>

          <div className={styles.headActions}>
            <Button variant="secondary" size="sm" onClick={handleRefresh}>
              Refresh status
            </Button>
            {canCancel ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmOpen(true)}
              >
                Cancel order
              </Button>
            ) : null}
          </div>
        </div>

        <div className={styles.layout}>
          <div className={styles.main}>
            <section className={styles.card} aria-label="Delivery progress">
              {order.status === "cancelled" ? (
                <Alert tone="warning" title="Order cancelled">
                  This order was cancelled. Refunds for prepaid orders reach the
                  source in 3 to 5 working days.
                </Alert>
              ) : (
                <OrderTracker
                  steps={buildOrderSteps(order)}
                  label="Order progress"
                  progressLabel="Delivery progress"
                />
              )}
            </section>

            <section className={styles.card} aria-label="Items in this order">
              <Heading level={2} size="md">
                Items
              </Heading>
              <ul className={styles.lines}>
                {order.lines.map((line) => (
                  <li key={line.productId} className={styles.line}>
                    {line.image ? (
                      <Image
                        src={line.image}
                        alt={line.name}
                        ratio="square"
                        rounded
                        className={styles.thumb}
                      />
                    ) : null}
                    <div className={styles.lineBody}>
                      <Text size="sm" weight="bold">
                        {line.name}
                      </Text>
                      <Text size="xs" tone="muted">
                        {line.brand ?? brand} | Qty {line.quantity} |{" "}
                        {formatCurrency(line.price)} each
                      </Text>
                    </div>
                    <PriceTag amount={line.price * line.quantity} size="sm" />
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.card} aria-label="Order help">
              {order.supportTickets.length > 0 ? (
                <div className={styles.tickets}>
                  <Heading level={2} size="md">
                    Your requests
                  </Heading>
                  <ul className={styles.ticketList}>
                    {order.supportTickets.map((ticket) => (
                      <li key={ticket.id} className={styles.ticket}>
                        <div className={styles.ticketHead}>
                          <Text size="sm" weight="bold">
                            {ticket.topic}
                          </Text>
                          <Badge
                            tone={
                              ticket.status === "open" ? "warning" : "success"
                            }
                          >
                            {ticket.status}
                          </Badge>
                        </div>
                        <Text size="sm" tone="muted">
                          {ticket.message}
                        </Text>
                        <Text size="xs" tone="muted">
                          {formatDay(ticket.createdAt)} | {ticket.id}
                        </Text>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <OrderSupport
                title="Need help with this order?"
                hint="Send a request and our support team will reply on email."
                topics={SUPPORT_TOPICS}
                topicValue={topic}
                topicLabel="Topic"
                messageLabel="Message"
                messageValue={message}
                messagePlaceholder="Tell us what went wrong"
                submitLabel="Send request"
                onChangeTopic={setTopic}
                onChangeMessage={setMessage}
                onSubmit={handleSupport}
              />
            </section>
          </div>

          <aside className={styles.aside}>
            <section className={styles.card} aria-label="Delivery address">
              <Heading level={2} size="sm">
                Delivery address
              </Heading>
              {order.address ? (
                <>
                  <Text size="sm" weight="bold">
                    {order.address.label}
                  </Text>
                  <Text size="sm" tone="muted">
                    {order.address.line1}, {order.address.city},{" "}
                    {order.address.state} {order.address.pincode}
                  </Text>
                  <Text size="sm" tone="muted">
                    {order.address.phone}
                  </Text>
                </>
              ) : (
                <Text size="sm" tone="muted">
                  No address saved for this order.
                </Text>
              )}
            </section>

            <section className={styles.card} aria-label="Payment summary">
              <Heading level={2} size="sm">
                Payment
              </Heading>
              <Text size="sm" tone="muted">
                Paid via {order.paymentMethod}
              </Text>
              <dl className={styles.totals}>
                <div>
                  <dt>Items total</dt>
                  <dd>{formatCurrency(order.subtotal)}</dd>
                </div>
                <div>
                  <dt>Discount</dt>
                  <dd>
                    {order.discount > 0
                      ? `- ${formatCurrency(order.discount)}`
                      : formatCurrency(0)}
                  </dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd>
                    {order.shipping === 0
                      ? "Free"
                      : formatCurrency(order.shipping)}
                  </dd>
                </div>
                <div>
                  <dt>Tax</dt>
                  <dd>{formatCurrency(order.tax)}</dd>
                </div>
                <div className={styles.totalRow}>
                  <dt>Total</dt>
                  <dd>{formatCurrency(order.total)}</dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>

        <ConfirmDialog
          open={confirmOpen}
          title="Cancel this order?"
          body="The order will be marked cancelled and cannot be restored."
          confirmLabel="Cancel order"
          cancelLabel="Keep order"
          danger
          onConfirm={handleCancel}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </MainLayout>
  );
}
