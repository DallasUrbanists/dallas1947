// Reuse the timetable artwork everywhere a service appears as a related item.
function serviceThumb(id){
 const {services,localImages,plates}=linesCatalog
 const image=id.startsWith('drt-')?localImages[id.slice(4)]:services.find(s=>pamphletId(s)===id)?.image
 return plates[image]?`<img alt="" loading="lazy" width="96" height="52" src="${plates[image]}">`:''
}
