export const production={
 project:'https://dallas1947.com',atlas:'https://atlas.dallas1947.com',play:'https://play.dallas1947.com'
}
export const ports={project:4710,atlas:4711,play:4712}
// Different hosts keep even local cookies separate. All listeners bind to loopback.
export const preview=Object.fromEntries(Object.entries(ports).map(([k,p])=>[k,'http://'+k+'.localhost:'+p]))
export const sites=process.argv.includes('--preview')?preview:production
export const root='dist/sites/'+(sites===preview?'preview':'release')
export const lifetime=24*60*60*1000
