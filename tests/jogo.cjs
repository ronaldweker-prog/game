// Load the inline WebGL game with an in-memory DOM, storage, audio and GPU.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
module.exports = function run(scenario){
const noop = () => {};
const gl = new Proxy({
 createBuffer: () => ({}), getShaderParameter: () => true, getProgramParameter: () => true,
 bufferData: (_,data) => assert.ok(data.every(Number.isFinite))
}, {get: (o,k) => o[k] ?? noop});
const elements = {}, buttons = [], storage = {};
function element(){
 return {
  style: {setProperty: noop}, classList: {toggle: noop},
  appendChild: b => buttons.push(b), insertAdjacentHTML: noop,
  getContext: () => gl, setPointerCapture: noop
 };
}
const hits = [];
const sound = {
 sampleRate: 44100, state: 'running',
 createBuffer: (_,size) => {
  const samples = new Float32Array(size);
  return {getChannelData: () => samples};
 },
 createGain: () => ({gain: {},connect: noop}),
 createStereoPanner: () => ({pan: {},connect: noop}),
 createBufferSource: () => ({
  playbackRate: {}, connect: noop, start(){ hits.push(this.buffer) }
 })
};
const ctx = vm.createContext({
 assert, hits, sound, buttons, innerWidth: 960, innerHeight: 540,
 matchMedia: () => ({matches:true}),requestAnimationFrame: noop,
 document: {createElement: element,getElementById: id => elements[id] ??= element()},
 localStorage: {getItem: k => storage[k], setItem: (k,v) => storage[k]=v}
});
ctx.window=ctx;
vm.runInContext(script,ctx);
vm.runInContext(scenario,ctx);
};
