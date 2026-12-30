// North-up Atlas feet. Input is projected survey metres with positive z north
// along Record. The same transform anchors streets, boarding points and riders.
function surveyFeet([lon,lat]){
 const ft=1/.3048
 return [(lon+96.7998)*93684*ft,(32.7776-lat)*110906*ft]
}
const recordOrigin=surveyFeet([-96.8067298,32.7782781])
function atlasFeet({x,z}){
 const ft=1/.3048
 return [recordOrigin[0]+(.97014*x-.24254*z)*ft,recordOrigin[1]+(-.24254*x-.97014*z)*ft]
}
