export function getPaymentProof(order = {}) {
  return (
    order.payment_proof_data ||
    order.paymentProofData ||
    order.payment_proof_url ||
    order.paymentProofUrl ||
    order.proof_url ||
    order.bukti_pembayaran ||
    null
  );
}
