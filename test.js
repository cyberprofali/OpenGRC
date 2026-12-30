const assert=require('node:assert/strict'), check=require('./model')
const r={risk:'Recovery',owner:'IT',action:'Restore',due:'2028-02-29',status:'Open',likelihood:3,impact:5}
assert.deepEqual(check([r]),[r])
for (const patch of [{owner:' '},{due:'2027-02-29'},{status:'Ignored'},{impact:6},{likelihood:1.2},{extra:true}])
  assert.throws(()=>check([{...r,...patch}]))
assert.throws(()=>check({}))
