export function createAudio(){
  let context:AudioContext|undefined
  let wind:GainNode|undefined,music:GainNode|undefined
  let state={sound:false,music:false}
  let soundLevel=.65,musicLevel=.45
  let effects:GainNode|undefined

  async function configure(next:typeof state){
    state=next
    if(!next.sound&&!next.music&&!context)return
    if(!context){
      context=new AudioContext()
      const noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate)
      const data=noise.getChannelData(0)
      let last=0
      for(let i=0;i<data.length;i++){last=last*.95+(Math.random()-.5)*.05;data[i]=last}
      const source=context.createBufferSource()
      source.buffer=noise;source.loop=true
      const low=context.createBiquadFilter()
      low.type='lowpass';low.frequency.value=430
      effects=context.createGain();effects.gain.value=soundLevel;effects.connect(context.destination)
      wind=context.createGain();wind.gain.value=0
      source.connect(low).connect(wind).connect(effects)
      source.start()
      music=context.createGain();music.gain.value=0;music.connect(context.destination)
      for(const frequency of [130.81,196,293.66]){
        const note=context.createOscillator(), level=context.createGain()
        note.type='sine';note.frequency.value=frequency;level.gain.value=.085
        note.connect(level).connect(music);note.start()
      }
    }
    await context.resume()
    wind?.gain.setTargetAtTime(state.sound?.31:0,context.currentTime,.3)
    applyVolume()
  }

  function applyVolume(){
    if(!context)return
    effects?.gain.setTargetAtTime(soundLevel,context.currentTime,.13)
    music?.gain.setTargetAtTime(state.music?.09*musicLevel:0,context.currentTime,.25)
  }
  function volume(sound:number,music:number){
    soundLevel=sound
    musicLevel=music
    applyVolume()
  }
  function cue(pitch:number,volume=.02){
    if(!context||!effects||!state.sound)return
    const now=context.currentTime
    const tone=context.createOscillator()
    const level=context.createGain()
    tone.type='triangle';tone.frequency.setValueAtTime(pitch,now)
    tone.frequency.exponentialRampToValueAtTime(pitch*.52,now+.095)
    level.gain.setValueAtTime(volume,now)
    level.gain.exponentialRampToValueAtTime(.0001,now+.11)
    tone.connect(level).connect(effects)
    tone.start();tone.stop(now+.12)
  }
  function bird(){
    if(!context||!effects||!state.sound)return
    for(const offset of [0,.19,.34]){
      const start=context.currentTime+offset
      const note=context.createOscillator()
      const level=context.createGain()
      note.type='sine'
      note.frequency.setValueAtTime(1780+offset*460,start)
      note.frequency.exponentialRampToValueAtTime(2590,start+.042)
      note.frequency.exponentialRampToValueAtTime(1880,start+.11)
      level.gain.setValueAtTime(.0001,start)
      level.gain.exponentialRampToValueAtTime(.012,start+.026)
      level.gain.exponentialRampToValueAtTime(.0001,start+.12)
      note.connect(level).connect(effects)
      note.start(start)
      note.stop(start+.13)
    }
  }
  return {configure,volume,cue,bird,dispose:()=>{void context?.close()}}
}
