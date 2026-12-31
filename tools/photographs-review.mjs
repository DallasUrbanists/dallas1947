// Local, owner-only standalone. Never run from the release pipeline.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
import assert from 'node:assert/strict'
const [folder,destination]=process.argv.slice(2)
assert(folder&&destination,'Pass an extracted references directory and an output directory outside the checkout')
const outside=path.relative(fs.realpathSync('.'),fs.realpathSync(destination))
assert(outside.startsWith('..'+path.sep)||path.isAbsolute(outside),'Write review files outside the checkout')
const src=fs.readFileSync('dist/atlas/index.html','utf8')
const data=src.split('\nconst photoData=')[1].split(';\n')[0]
const obj=JSON.parse(data)
const expected=JSON.parse(fs.readFileSync('tools/photo-hashes.json','utf8'))
assert.equal(obj.views.length,Object.keys(expected).length)
const files=fs.readdirSync(folder)
for(const v of obj.views){
 const figure=v.id.slice(4).toUpperCase()
 const {type,hash}=expected[figure]
 // Exact filenames override the baseline package's Fnnn_ELMnnn filenames.
 const filename=figure+'.'+type
 const options=files.includes(filename)?[filename]:files.filter(f=>f.startsWith(figure+'_ELM')&&/\.(jpg|png)$/i.test(f))
 assert.equal(options.length,1,figure)
 const bytes=fs.readFileSync(path.join(folder,options[0]))
 assert.equal(createHash('sha256').update(bytes).digest('hex'),hash,figure)
 v.original='data:image/'+type+';base64,'+bytes.toString('base64')
 const small=path.join(folder,'thumbs',figure+'.jpg')
 if(fs.existsSync(small))v.preview='data:image/jpeg;base64,'+fs.readFileSync(small).toString('base64')
}
const find=id=>obj.views.find(v=>v.id===id)
find('elm-f010').detail=find('elm-f011').original
const preview=src.replace(data,()=>JSON.stringify(obj)).replace('page(readTab())',"if(!location.hash)history.replaceState(null,'','#photos');page(readTab())")
new Script(preview.split('<script>')[1].split('</script>')[0])
const output=path.join(destination,'Atlas_Photographs_05.html')
fs.writeFileSync(output,preview,{flag:'wx'})
console.log('Private review',output)
