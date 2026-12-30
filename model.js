function validate(rows) {
  if (!Array.isArray(rows)) throw Error('Expected an array of risks')
  const keys = ['risk','owner','action','due','status','impact','likelihood']
  return rows.map(r => {
    if (!r || Object.keys(r).length !== keys.length ||
      !keys.slice(0,5).every(k=>typeof r[k]==='string' && r[k].trim() && !/[\r\n]/.test(r[k])) ||
      !['Open','Accepted','Closed'].includes(r.status) ||
      ![r.impact,r.likelihood].every(x=>Number.isInteger(x)&&x>=1&&x<=5) ||
      !/^\d{4}-\d\d-\d\d$/.test(r.due) || r.due.startsWith('0000') || !Number.isFinite(Date.parse(r.due)) ||
      new Date(r.due).toISOString().slice(0,10)!==r.due) throw Error('Check risk fields, dates and scores')
    return Object.fromEntries(keys.map(k=>[k,r[k]]))
  })
}
if (typeof module !== 'undefined') module.exports = validate
