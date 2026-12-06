export function availableLanguages(tracks: {name?:string;lang?:string}[]) {return tracks.map((track,index)=>({index,label:track.name||track.lang||`Track ${index+1}`}));}
export function streamIsHls(url:string){return /\.m3u8(?:\?|$)/i.test(url);}
