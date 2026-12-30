let rows = [{risk:'Recovery time unverified',owner:'IT lead',action:'Run timed restore and attach results',due:'2027-02-01',impact:5,likelihood:3,status:'Open'}]
const check = validate
const rank = r => r.status==='Closed' ? 0 : r.impact*r.likelihood
const today = new Date().toISOString().slice(0,10)
const cells = r => [r.risk,r.owner,r.impact*r.likelihood,r.action,r.due+(r.status!=='Closed'&&r.due<today?' • overdue':''),r.status]
const countLabel = (n, label, plural=label+'s') => n+' '+(n===1?label:plural)
const summary = () => countLabel(rows.filter(r=>r.status==='Open').length,'open risk')
document.querySelector('#upload').onchange=async e=>{
  try {
    const file=e.target.files[0]
    if (!file) return
    if(file.size>1000000) throw Error('Use a file of at most 1 MB')
    const items=check(JSON.parse(await file.text()))
    if(confirm('Replace current register with '+items.length+' entries?')) { rows=items; form.reset(); render() }
  } catch(err) {
    // JSON.parse errors may quote input. Keep file contents out of alerts.
    alert(err instanceof SyntaxError ? 'Invalid JSON. Check the file format.' : err.message)
  }
  finally {e.target.value=''}
}
const form=document.querySelector('form')
const saveButton=document.querySelector('#save')
let editing=null
form.onreset=()=>{editing=null;saveButton.textContent='Add entry'}
form.onsubmit=e=>{
  e.preventDefault()
  const entry={}
  for (const field of form.elements) if(field.name)
    entry[field.name]=field.type==='checkbox'?field.checked:field.type==='number'?field.valueAsNumber:field.value.trim()
  try {
    const item=check([entry])[0]
    const next=rows.slice()
    next[editing===null ? rows.length : editing]=item
    if(new Blob([JSON.stringify(next)]).size>1000000) throw Error('Register exceeds the 1 MB import limit')
    rows=next
    form.reset()
    render()
  } catch(err){alert(err.message)}
}
function render(){
  const body=document.querySelector('tbody')
  body.replaceChildren()
  rows.sort((a,b)=>rank(b)-rank(a))
  document.querySelector('output').textContent=countLabel(rows.length,'entry','entries')+' · '+summary()
  rows.forEach((item,i)=>{
    const tr=body.insertRow()
    for(const value of cells(item)) tr.insertCell().textContent=value
    const actions=tr.insertCell()
    for(const label of ['Edit','Remove']){
      const button=document.createElement('button')
      button.textContent=label
      button.setAttribute('aria-label',label+' '+(item.finding || item.risk))
      button.onclick=()=>{
        if(label==='Remove'){
          if(confirm('Remove this entry?')){rows.splice(i,1);form.reset();render()}
          return
        }
        editing=i
        for(const [key,value] of Object.entries(item)){
          const field=form.elements.namedItem(key)
          if(field.type==='checkbox')field.checked=value
          else field.value=value
        }
        saveButton.textContent='Save changes'
        form.elements[0].focus()
      }
      actions.append(button)
    }
  })
}
document.querySelector('#clear').onclick=()=>{if(confirm('Clear all entries?')){rows=[];form.reset();render()}}
document.querySelector('#download').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(rows)],{type:'application/json'}))
  link.download=document.title+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
render()
