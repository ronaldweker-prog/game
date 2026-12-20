'use strict';
// Exercise the actual file-origin menu and verify that it never grants
// universal file access or redirects to an arbitrary server.
require('./jogo.cjs')(`{
 const valid=[
  ['192.168.1.20','http://192.168.1.20:8080/'],
  ['http://10.0.0.12:8090/','http://10.0.0.12:8090/'],
  ['172.16.0.5:65535','http://172.16.0.5:65535/'],
  ['172.31.9.1','http://172.31.9.1:8080/'],
  ['169.254.10.2:80','http://169.254.10.2:80/']
 ];
 for(const [input,output] of valid)assert.equal(lanAddress(input),output);
 for(const input of ['','https://192.168.1.1','192.168.1.1.evil.test','192.168.1.1@8.8.8.8','192.168.1.1/coop','192.168.1.1?x=1','192.168.01.1','192.168.256.1','127.0.0.1','8.8.8.8','172.32.0.1','192.168.1.1:65536','10.0.0.1:0','file:///etc/passwd'])assert.equal(lanAddress(input),null,input);
 state=fresh();state.stage=4;state.fiber=14;save();const before=JSON.stringify(read('renascer.coral1'));
 const calls=[];globalThis.location={protocol:'file:',assign:url=>calls.push(url)};
 $('coopSetup').onclick();assert.equal(mode,'panel');
 const connect=buttons.findLast(b=>b.textContent==='Conectar à rede local');assert.ok(connect);
 $('lanhost').value='8.8.8.8';connect.onclick();assert.equal(calls.length,0);assert.match($('lanstatus').textContent,/IP privado/);
 $('lanhost').value='192.168.1.20:8080';connect.onclick();assert.deepEqual(calls,['http://192.168.1.20:8080/']);
 assert.equal(JSON.stringify(read('renascer.coral1')),before);
 assert.equal(localStorage.getItem('renascer.lan.host'),'192.168.1.20:8080');
 location.protocol='http:';coopMenu();assert.ok(buttons.findLast(b=>b.textContent==='Criar sala'));assert.equal(calls.length,1);
}`);
console.log('Android LAN: validação de IP, menu offline, navegação local, campanha e menu de sala preservados.');
