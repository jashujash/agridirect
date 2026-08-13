export default function Terms() {
  return (
    <div className="card" style={{ maxWidth: 760, margin: '0 auto' }}>
      <h1>Terms &amp; Conditions</h1>
      <p className="muted">Last updated: {new Date().getFullYear()}</p>

      <h3>1. Overview</h3>
      <p>AgriDirect is a marketplace connecting farmers directly with consumers. By using the
      platform you agree to these terms.</p>

      <h3>2. Accounts</h3>
      <p>You are responsible for keeping your account credentials secure and for all activity
      under your account. Farmers and consumers must provide accurate information.</p>

      <h3>3. Listings &amp; Orders</h3>
      <p>Farmers are responsible for the accuracy of their product listings, pricing and stock.
      Product listings are subject to review and approval before appearing in the marketplace.
      Orders are fulfilled on a Cash-on-Delivery basis.</p>

      <h3>4. Payments</h3>
      <p>All transactions are settled directly between the farmer and the consumer at delivery.
      AgriDirect does not process online payments.</p>

      <h3>5. Prohibited Use</h3>
      <p>Users may not misuse the platform, post misleading listings, or attempt to disrupt the
      service. Accounts violating these terms may be suspended.</p>

      <h3>6. Contact</h3>
      <p>Questions about these terms? Email <a href="mailto:support@agridirect.com">support@agridirect.com</a>.</p>
    </div>
  );
}
