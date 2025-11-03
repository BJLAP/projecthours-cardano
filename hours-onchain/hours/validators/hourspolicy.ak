use aiken/collection/list as list
use aiken/crypto.{VerificationKeyHash}
use cardano/assets.{PolicyId}
use cardano/transaction.{Transaction}

// Minimal action to keep the shape for later
pub type Action {
  Approve
  Revoke
}

// Minimal redeemer we can extend later
pub type TimesheetRedeemer {
  minutes: Int,
  approver_pkh: VerificationKeyHash,
  action: Action,
}

// Parameter: issuer verification key hash (must sign)
validator hourspolicy(issuer_pkh: VerificationKeyHash) {
  // NEW-STYLE mint handler: (redeemer, policy_id, tx) -> Bool
  mint(r: TimesheetRedeemer, _policy_id: PolicyId, self: Transaction) {
    // Did this key hash sign the tx?
    let signed_by =
      fn(pkh: VerificationKeyHash) -> Bool {
        list.any(self.extra_signatories, fn(k) { k == pkh })
      }

    // Basic guards we can enforce without inspecting Value:
    // - issuer signed
    // - approver (from redeemer) signed
    // - minutes > 0
    r.minutes > 0 && signed_by(issuer_pkh) && signed_by(r.approver_pkh)
  }

  // Reject if used under any other purpose
  else(_) {
    False
  }
}
