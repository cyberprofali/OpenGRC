// Exercise the form handlers with a minimal DOM adapter. Run with node interaction.test.js.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict')
const dir='OpenGRC'
{
  const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
  const table={rows:[],replaceChildren(){this.rows=[]},insertRow(){
    const cells=[]
    this.rows.push(cells)
    return {insertCell(){const cell={buttons:[],append(b){this.buttons.push(b)}}; cells.push(cell);return cell}}
  }}
  const elements=Array.from(read('index.html').matchAll(/<(?:input|select) name="(\w+)"([^>]*)>/g),m=>({
    name:m[1],type:m[2].match(/type="(\w+)"/)?.[1]||'text',focus(){}}))
  elements.namedItem=k=>elements.find(e=>e.name===k)
  const form={elements,reset(){this.onreset()}}
  const nodes={form,tbody:table}
  const document={querySelector:k=>nodes[k]??={},createElement:()=>({setAttribute(){}})}
  const context=vm.createContext({document,Blob,confirm:()=>true,alert:s=>{throw Error(s)}})
  vm.runInContext(read('model.js')+'\n'+read('app.js'),context)
  const riskApp = dir==='OpenGRC'
  const evaluate = code => vm.runInContext(code,context)
  if (riskApp) {
    assert.equal(table.rows[0][2].textContent,15)
    assert.equal(evaluate("check(JSON.parse(JSON.stringify(rows)))[0].owner"),'IT lead')
  } else {
    assert.deepEqual(table.rows.map(row=>row[0].textContent),['P1','P3'])
    assert.deepEqual(table.rows.map(row=>row[3].textContent),[73,49])
  }
  assert.equal(nodes.output.textContent,riskApp?'1 entry · 1 open risk':'2 entries · 1 P1 finding')
  const original=table.rows.length
  assert.equal(original,dir==='OpenGRC'?1:2)
  table.rows[0].at(-1).buttons[0].onclick()
  const values={risk:'Test',owner:'IT',status:'Closed',action:'Done',due:'2027-01-01',finding:'Test'}
  for(const field of elements){
    field.value=values[field.name]||''
    field.valueAsNumber=4
    field.checked=false
  }
  form.onsubmit({preventDefault(){}})
  assert(table.rows.some(row=>row.some(cell=>cell.textContent==='Test')))
  form.onsubmit({preventDefault(){}})
  assert.equal(table.rows.length,original+1)
  table.rows[0].at(-1).buttons[1].onclick()
  assert.equal(table.rows.length,original)
  nodes['#clear'].onclick()
  assert.equal(table.rows.length,0)
  console.log(dir,'render, edit, add, remove, clear passed')
}
