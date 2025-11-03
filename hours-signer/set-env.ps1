# --- Blockfrost API key (from https://blockfrost.io) ---
$env:BLOCKFROST_KEY = "preprod1Vj7ouSfNDuWVC2DlLsdGxqoQs4VeKk1"

# --- Issuer private key (from genKeys.js output) ---
$env:ISSUER_SK = "ed25519_sk163c3xaxzuqv6dgvd9fnd63k7ggu2c6fc6xsltt9lpg4q2ez8935shwa35z"
#Address: addr_test1vrceu594v7q4rk9thaga0z8h4fz62kfrkk0f055kuq047lcxxspzv

# --- Approver private key (from genKeys.js output) ---
$env:APPROVER_SK = "ed25519_sk1lyrj60an3ghpukpvehza66xdsdlh794hcxf045n7k58htq4fg48q4mnvrj"
#Address: addr_test1vzevzjwwl9qr024sjsztpygfuu046p7smjx5ayrxlve3rdct8hf07
# --- Optional: show what’s set ---
Write-Host "Environment variables set for this PowerShell session:"
Write-Host "BLOCKFROST_KEY: $($env:BLOCKFROST_KEY.Substring(0,20))..."
Write-Host "ISSUER_SK: $($env:ISSUER_SK.Substring(0,20))..."
Write-Host "APPROVER_SK: $($env:APPROVER_SK.Substring(0,20))..."
