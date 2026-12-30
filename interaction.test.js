// Exercise the form handlers with a minimal DOM adapter. Run with node interaction.test.js.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const table={rows:[],replaceChildren(){this.rows=[]},insertRow(){
  const cells=[]
  this.rows.push(cells)
  return {insertCell(){const cell={buttons:[],append(b){this.buttons.push(b)}}; cells.push(cell);return cell}}
}}
const elements=Array.from(read('index.html').matchAll(/<(?:input|select) name="(\w+)"([^>]*)>/g),m=>({
  name:m[1],type:m[2].match(/type="(\w+)"/)?.[1]||'text',focus(){}}))
elements.namedItem=k=>elements.find(e=>e.name===k)
const form={elements,reset(){
  this.onreset()
  for(const field of elements){ field.value=''; field.checked=false }
}}
const nodes={form,tbody:table}
let download,blob,revoked,accept=true
const alerts=[]
const document={
  title:read('index.html').match(/<title>(.+?)<\/title>/)[1],
  querySelector:k=>nodes[k]??={},
  createElement:()=>({setAttribute(){},click(){download=this.download}})
}
const context=vm.createContext({
  document,Blob,confirm:()=>accept,alert:msg=>alerts.push(msg),
  URL:{
    createObjectURL:data=>{blob=data;return 'blob:example'},
    revokeObjectURL:url=>{revoked=url}
  },
  setTimeout:fn=>fn()
})
vm.runInContext(read('model.js')+'\n'+read('app.js'),context)
const field=key=>elements.namedItem(key)
const submit=()=>{
  for (const input of elements) if(input.type==='number') input.valueAsNumber=Number(input.value)
  form.onsubmit({preventDefault(){}})
}
const edit=i=>table.rows[i].at(-1).buttons[0].onclick()
const remove=i=>table.rows[i].at(-1).buttons[1].onclick()
const column=i=>table.rows.map(r=>r[i].textContent)
async function exportRows(){
  nodes['#download'].onclick()
  assert.equal(download,document.title+'.json')
  assert.equal(blob.type,'application/json')
  assert.equal(revoked,'blob:example')
  return JSON.parse(await blob.text())
}
async function upload(text){
  const target={files:[new Blob([text])],value:'example.json'}
  await nodes['#upload'].onchange({target})
  assert.equal(target.value,'')
}
async function run(){
  assert.equal(nodes.output.textContent,'1 entry · 1 open risk')
  assert.equal(column(2)[0],15)
  const original=await exportRows()
  assert.equal(original[0].owner,'IT lead')
  accept=false
  await upload(read('example.json'))
  assert.deepEqual(await exportRows(),original)
  accept=true
  await upload(read('example.json'))
  assert.deepEqual(column(2),[15,6,20])
  assert.deepEqual(column(5),['Open','Accepted','Closed'])
  assert.equal(nodes.output.textContent,'3 entries · 1 open risk')
  edit(0)
  field('likelihood').value='2'
  submit()
  assert.deepEqual(column(2),[10,6,20])
  const edited=await exportRows()
  assert.equal(edited[0].owner,'Finance')
  assert.equal(edited[0].likelihood,2)
  for(const [text,msg] of [
    ['invalid demo record','Invalid JSON. Check the file format.'],
    [JSON.stringify([...edited,{...edited[0],due:'2025-02-29'}]),'Check risk fields, dates and scores'],
    ['a'.repeat(1000001),'Use a file of at most 1 MB']
  ]){
    await upload(text)
    assert.equal(alerts.shift(),msg)
    assert.deepEqual(await exportRows(),edited)
  }
  edit(0)
  field('action').value='é'.repeat(500000)
  submit()
  assert.equal(alerts.shift(),'Register exceeds the 1 MB import limit')
  assert.deepEqual(await exportRows(),edited)
  form.reset()
  for(const [name,val] of Object.entries(original[0])) field(name).value=String(val)
  submit()
  assert.deepEqual(column(2),[15,10,6,20])
  accept=false
  remove(0)
  nodes['#clear'].onclick()
  assert.equal(table.rows.length,4)
  accept=true
  remove(0)
  assert.equal(table.rows.length,3)
  nodes['#clear'].onclick()
  assert.equal(table.rows.length,0)
  await upload(JSON.stringify(edited))
  assert.deepEqual(await exportRows(),edited)
  assert.deepEqual(alerts,[])
  console.log('OpenGRC import, edit, add, export, cancel, validation, remove and clear passed')
}
run().catch(err=>{console.error(err);process.exitCode=1})
