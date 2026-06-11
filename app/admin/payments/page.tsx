import { SiteHeader } from "@/components/SiteHeader";

export default function AdminPaymentsPage() {
  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="page-head">
          <h1>Payments and Enrollments</h1>
          <p>Razorpay verified payments yahan track honge. Successful payment auto access dega.</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Student</th>
                <th>Product</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Sample</td>
                <td>student@example.com</td>
                <td>Foundation Batch</td>
                <td>Rs. 499</td>
                <td>Paid</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
