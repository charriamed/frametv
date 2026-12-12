'use strict';
// Small helper that runs inside TizenBrew on the TV.
// The home screen page can't read files on the TV, so this serves the
// installed apps' own icons to it at http://127.0.0.1:47811/icon?path=...
// It only listens on the TV itself and only returns image files.

var http = require('http');
var fs = require('fs');
var url = require('url');

var TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif' };

var server = http.createServer(function (req, res) {
  var u = url.parse(req.url, true);
  if (u.pathname === '/launch-test') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    if (req.method !== 'POST') { res.writeHead(405); res.end('POST requis'); return; }
    var ids = {"RN1MCdNq8t.Netflix": "11101200001", "evKhCgZelL.AmazonIgnitionLauncher2": "3201512006785", "9Ur5IzDKqV.TizenYouTube": "111299001912", "rJeHak5zRg.Spotify": "3201606009684", "hqvEcNEudw.TizenTubeStandalone": "hqvEcNEudw.TizenTubeStandalone", "A2STVStore.Store": "A2STVStore.Store", "OjBS9h5ZF9.emanual": "20182100010", "jLU2jKvbyN.PrivacyChoices": "3201909019271", "xvvl3S1bvH.TizenBrewStandalone": "xvvl3S1bvH.TizenBrewStandalone"};
    var body = '';
    req.on('data', function(c) { body += c; if (body.length > 200) req.destroy(); });
    req.on('end', function() {
      if (!Object.prototype.hasOwnProperty.call(ids, body)) { res.writeHead(400); res.end('Application inconnue'); return; }
      var target = http.request({hostname:'127.0.0.1',port:8001,path:'/api/v2/applications/'+encodeURIComponent(ids[body]),method:'POST',headers:{'Content-Length':0}}, function(r) {
        r.resume(); res.end('API Samsung : HTTP '+r.statusCode+' (vérifier ouverture)');
      });
      target.setTimeout(4000,function(){target.destroy(new Error('délai dépassé'));});
      target.on('error',function(e){res.end('API Samsung : '+e.message);}); target.end();
    }); return;
  }
  if (u.pathname === '/ping') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    res.end('ok');
    return;
  }
  if (u.pathname !== '/icon') { res.writeHead(404); res.end(); return; }

  var p = String(u.query.path || '').replace(/^file:\/\//, '');
  var ext = (p.split('.').pop() || '').toLowerCase();
  if (p.charAt(0) !== '/' || p.indexOf('..') >= 0 || !TYPES[ext]) { res.writeHead(400); res.end(); return; }

  fs.readFile(p, function (err, data) {
    if (err) { res.writeHead(404, { 'Access-Control-Allow-Origin': '*' }); res.end(); return; }
    res.writeHead(200, {
      'Content-Type': TYPES[ext],
      'Cache-Control': 'max-age=604800',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(data);
  });
});

server.on('error', function () { /* already running (port in use) - nothing to do */ });
server.listen(47811, '127.0.0.1');
