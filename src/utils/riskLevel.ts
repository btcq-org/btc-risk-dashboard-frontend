export const getRiskLevelColor = (riskLevel: string) => {
  switch (riskLevel) {
    case 'High':
      return 'bubble-chip bubble-chip-danger'
    case 'Medium':
      return 'bubble-chip bubble-chip-warning'
    case 'Low':
      return 'bubble-chip bubble-chip-success'
    default:
      return 'bubble-chip bubble-chip-neutral'
  }
}

export const getStatusDotColor = (riskLevel: string) => {
  switch (riskLevel) {
    case 'High':
      return 'bg-danger'
    case 'Medium':
      return 'bg-bitcoin'
    case 'Low':
      return 'bg-success'
    default:
      return 'bg-fg-faint'
  }
}

// High risk script types
export const HIGH_RISK_TYPES = ['P2PK', 'P2MS', 'P2PR', 'P2TR']

// Medium risk script types (when address is reused)
export const MEDIUM_RISK_TYPES = ['P2PKH', 'P2SH', 'P2WPKH', 'P2WSH', 'Bech32']

/**
 * Determines the risk level of a UTXO based on its script type
 * @param scriptPubType The script pub type (e.g., 'P2PKH', 'P2PK', etc.)
 * @param isAddressReused Whether the address appears multiple times in the UTXO set (currently not used in UI)
 * @returns 'High' | 'Medium' | 'Low'
 */
export const calculateUTXORiskLevel = (
  scriptPubType: string,
  isAddressReused: boolean = false
): 'High' | 'Medium' | 'Low' => {
  if (isAddressReused) {
    return 'High'
  }

  // High risk script types are always high risk
  if (HIGH_RISK_TYPES.includes(scriptPubType)) {
    return 'High'
  }

  // Medium risk script types are medium risk only if address is reused
  // Note: Address reuse check is disabled in UI for now
  if (MEDIUM_RISK_TYPES.includes(scriptPubType)) {
    return 'Medium'
  }

  // Default to low risk
  return 'Low'
}

/**
 * Checks if an address is reused in a list of UTXOs
 * @param address The address to check
 * @param utxos List of UTXOs to search in
 * @returns true if the address appears more than once
 */
export const isAddressReused = (address: string, utxos: Array<{ address: string }>): boolean => {
  const count = utxos.filter(utxo => utxo.address === address).length
  return count > 1
}
