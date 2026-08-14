export interface Receipt {
  trade_id: string;
  buyer: string;
  seller: string;
  amount_usdc: number;
  amount_mxn: number;
  rate: number;
  state: string;
  issued_at: string;
  summary: string;
}

interface ReceiptSource {
  id: string;
  buyer: string;
  seller: string;
  amount_usdc: number;
  amount_mxn: number;
  rate: number;
  state: string;
}

export function buildReceipt(trade: ReceiptSource): Receipt {
  return {
    trade_id: trade.id,
    buyer: trade.buyer,
    seller: trade.seller,
    amount_usdc: trade.amount_usdc,
    amount_mxn: trade.amount_mxn,
    rate: trade.rate,
    state: trade.state,
    issued_at: new Date().toISOString(),
    summary: `${trade.amount_usdc} USDC ⇄ ${trade.amount_mxn} MXN @ ${trade.rate} (trade ${trade.id}, ${trade.state})`,
  };
}
