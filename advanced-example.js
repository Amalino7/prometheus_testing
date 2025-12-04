'use strict';

const express = require('express');
const app = express();
const promClient = require('prom-client');

const promBundle = require('.'); 

const bundle = promBundle({
  buckets: [0.1, 0.4, 0.7],
  includeMethod: true,
  includePath: true,
  customLabels: {year: null},
  transformLabels: labels => Object.assign(labels, {year: new Date().getFullYear()}),
  //JX: Changed from '/prometheus' to '/metrics' as requested
  metricsPath: '/metrics', 
  promClient: {
    collectDefaultMetrics: {
    }
  },
  urlValueParser: {
    minHexLength: 5,
    extraMasks: [
      "^[0-9]+\\.[0-9]+\\.[0-9]+$", 
      /^[0-9]+\-[0-9]+\-[0-9]+$/ 
    ]
  },
  normalizePath: [
    ['^/foo', '/example'] 
  ]
});

app.use(bundle);

// native prom-client metric (no prefix)
const c1 = new promClient.Counter({name: 'c1', help: 'c1 help'});
c1.inc(10);

app.get('/foo/:id', (req, res) => {
  setTimeout(() => {
    res.send('foo response\n');
  }, 500);
});
app.delete('/foo/:id', (req, res) => {
  setTimeout(() => {
    res.send('foo deleted\n');
  }, 300);
});
app.get('/bar', (req, res) => res.send('bar response\n'));

app.listen(3000, () => console.info(
  `listening on 3000
test in shell console:

curl localhost:3000/foo/1234
curl localhost:3000/metrics
`
));