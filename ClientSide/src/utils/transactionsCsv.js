const CSV_HEADERS = ['Transaction ID', 'Date', 'User', 'Type', 'Direction', 'Amount', 'Status', 'Reference', 'Unique Key']

const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`

export function buildTransactionsCsv(rows, labels) {
  const lines = rows.map((r) => [
    r.id,
    r.date,
    r.userName,
    labels[r.type] || r.type,
    r.direction,
    r.amount,
    r.status,
    r.reference,
    r.uniqueKey,
  ].map(csvCell).join(','))
  return [CSV_HEADERS.map(csvCell).join(','), ...lines].join('\n')
}
